const respond=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const fail=(code,status=400)=>{throw respond({error:code},status)};
const districts='Thiruvananthapuram,Kollam,Pathanamthitta,Alappuzha,Kottayam,Idukki,Ernakulam,Thrissur,Palakkad,Malappuram,Kozhikode,Wayanad,Kannur,Kasaragod'.split(',');
const id=()=>crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase();
export function dates(ms=Date.now()){
 const today=new Date(ms+19800000).toISOString().slice(0,10);
 return {today,cutoff:String(+today.slice(0,4)-18)+today.slice(4)};
}
async function api(req,env,url){
 const owner=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email');
 const admin=!!(owner && email && env.SJP_ADMIN_EMAIL && email.toLowerCase()===env.SJP_ADMIN_EMAIL.toLowerCase());
 const q=(sql,...args)=>env.DB.prepare(sql).bind(...args);
 const regularFee=(await q('SELECT fee FROM settings WHERE id=1').first())?.fee??50;
 const submitted=Date.now();
 const {today,cutoff}=dates(submitted);
 const early=today<='2027-01-20';
 const fee=early?20:regularFee;
 if(url.pathname==='/api/price'&&req.method==='GET')return respond({early,fee,regularFee});
 const route=url.pathname.slice(5);
 if(route==='state'&&req.method==='GET'){
  const basic={early,regularFee,fee,today,cutoff,admin,signed:!!(owner&&email),members:[],applications:[]};
  if(!basic.signed)return respond(basic);
  const review=admin&&url.searchParams.get('review')==='1';
  const filter=review?[]:[owner];
  const members=(await q('SELECT id,name,dob,district,guardian,fee,phone,created,approved FROM members'+(review?'':' WHERE owner=?')+' ORDER BY created DESC',...filter).all()).results;
  const applications=(await q('SELECT a.* FROM applications a JOIN members m ON m.id=a.member'+(review?'':' WHERE m.owner=?')+' ORDER BY a.created DESC',...filter).all()).results;
  return respond({...basic,members,applications});
 }
 if(!owner||!email)fail('signin',401);
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('x-sjp')!=='1')fail('denied',403);
 if(Number(req.headers.get('content-length'))>2300000)fail('invalid');
 const f=await req.formData();
 const read=(k,max=120,min=1)=>{
  const v=f.get(k);if(typeof v!=='string'||v.trim().length<min||v.trim().length>max||/[\x00-\x08\x0e-\x1f]/.test(v))fail('invalid');return v.trim().replace(/\s+/g,' ');
 };
 const now=new Date(submitted).toISOString();
 if(route==='join'){
  const dob=read('dob',10),name=read('name',80,2),district=read('district'),phone=read('phone',10);
  if(!/^\d{4}-\d\d-\d\d$/.test(dob)||!Number.isFinite(Date.parse(dob))||new Date(dob).toISOString().slice(0,10)!==dob||dob>today||dob<'1900-01-01'||!districts.includes(district)||!/^[6-9]\d{9}$/.test(phone)||f.get('consent')!=='on')fail('invalid');
  const minor=dob>cutoff;
  if(minor!==(f.get('kind')==='student')||(!minor&&f.get('kind')!=='adult'))fail('age');
  if(minor&&f.get('guardianConsent')!=='on')fail('guardian');
  if(+read('fee')!==fee)fail('changed',409);
  const result=await q('INSERT INTO members(id,owner,name,dob,district,phone,guardian,fee,created) SELECT ?,?,?,?,?,?,?,?,? WHERE ?=1 OR ?=coalesce((select fee from settings where id=1),50)','SJP-'+id(),owner,name,dob,district,phone,minor?read('guardian',80,2):'',fee,now,early?1:0,fee).run();
  if(!result.meta.changes)fail('changed',409);
 }else if(route==='apply'){
  const member=read('member'),kind=read('kind');
  const m=await q('SELECT * FROM members WHERE owner=? AND id=? AND approved IS NOT NULL',owner,member).first();
  if(!m)fail('denied',403);
  const minor=m.dob>cutoff;
  if(!['employment','student','social'].includes(kind)||(kind==='employment'&&minor)||(kind==='student'&&!minor))fail('age',403);
  const keys=kind==='employment'?['qualification','skills','interests','work_experience']:kind==='student'?['grade','support']:['support'];
  const details=Object.fromEntries(keys.map(k=>[k,read(k,400)]));
  const appId='APP-'+id(),resume=f.get('resume');
  if(resume?.size){
    if(kind!=='employment'||resume.size>2097152||await resume.slice(0,5).text()!=='%PDF-')fail('pdf');
    await env.BUCKET.put(appId,resume.stream());details.resume=true;
  }
  try{await q('INSERT INTO applications VALUES(?,?,?,?,?,?)',appId,member,kind,JSON.stringify(details),now,'received').run()}
  catch(e){if(details.resume)await env.BUCKET.delete(appId);throw e}
 }else{
  if(!admin)fail('denied',403);
  if(route==='approve'){
   const receipt=read('receipt',64,3).toUpperCase();
   if(!/^[A-Z0-9._/-]+$/.test(receipt)||f.get('verified')!=='on')fail('invalid');
   const pending=await q('SELECT guardian FROM members WHERE id=?',read('member')).first();
   if(pending?.guardian&&f.get('guardianVerified')!=='on')fail('guardian');
   const result=await q('UPDATE members SET approved=?,receipt=?,reviewer=?,guardianVerified=? WHERE id=? AND fee=? AND approved IS NULL',now,receipt,owner,pending?.guardian?now:null,read('member'),+read('fee')).run();
   if(!result.meta.changes)fail('changed',409);
  }else if(route==='fee'){
   const next=+read('fee');if(!Number.isSafeInteger(next)||next<1||next>100000)fail('invalid');
   await q('INSERT INTO settings VALUES(1,?) ON CONFLICT(id) DO UPDATE SET fee=excluded.fee',next).run();
  }else if(route==='status'){
   const status=read('status');if(!['received','review','matched','completed'].includes(status))fail('invalid');
   await q('UPDATE applications SET status=? WHERE id=?',status,read('app')).run();
  }else if(route==='resume'){
   const app=read('app');if(!/^APP-[A-F0-9]{16}$/.test(app))fail('invalid');
   const file=await env.BUCKET.get(app);if(!file)fail('missing',404);
   return new Response(file.body,{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="resume.pdf"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  }else fail('missing',404);
 }
 return respond({ok:true});
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname.startsWith('/api/')){
  try{return await api(req,env,url)}catch(e){
   if(e instanceof Response)return e;
   if(String(e).includes('UNIQUE constraint'))return respond({error:'duplicate'},409);
   return respond({error:'offline'},503);
  }
 }
 const path=Object.hasOwn(assets,url.pathname)?url.pathname:'/index.html';
 const types={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',json:'application/json',woff:'font/woff',woff2:'font/woff2',ico:'image/x-icon',webp:'image/webp',png:'image/png',xml:'application/xml',txt:'text/plain'};
 return new Response(Uint8Array.from(atob(assets[path]),c=>c.charCodeAt(0)),{headers:{'Content-Type':types[path.split('.').pop()]||'application/octet-stream','Cache-Control':path.startsWith('/assets/')?'public,max-age=31536000,immutable':'no-cache'}});
}};
