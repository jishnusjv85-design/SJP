import React,{useEffect,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {useSite} from './routes';
import {Download,LockKeyhole} from 'lucide-react';
export const options = {
  district:
    "Thiruvananthapuram,Kollam,Pathanamthitta,Alappuzha,Kottayam,Idukki,Ernakulam,Thrissur,Palakkad,Malappuram,Kozhikode,Wayanad,Kannur,Kasaragod|തിരുവനന്തപുരം,കൊല്ലം,പത്തനംതിട്ട,ആലപ്പുഴ,കോട്ടയം,ഇടുക്കി,എറണാകുളം,തൃശ്ശൂർ,പാലക്കാട്,മലപ്പുറം,കോഴിക്കോട്,വയനാട്,കണ്ണൂർ,കാസർഗോഡ്",
  qualification:
    "No formal education,Primary,Secondary (SSLC),Higher Secondary (Plus Two),ITI,Diploma,Undergraduate,Postgraduate|ഔപചാരിക വിദ്യാഭ്യാസമില്ല,പ്രാഥമികം,എസ്എസ്എൽസി,പ്ലസ് ടു,ഐടിഐ,ഡിപ്ലോമ,ബിരുദം,ബിരുദാനന്തര ബിരുദം",
  work_experience:
    "Fresher,Under 1 year,1–3 years,3–5 years,5–10 years,Over 10 years|തുടക്കക്കാരൻ,ഒരു വർഷത്തിൽ താഴെ,1–3 വർഷം,3–5 വർഷം,5–10 വർഷം,10 വർഷത്തിൽ കൂടുതൽ",
};
const site='https://sjpp-kerala-welfare.sizedbuttercup2048.chatgpt.site';
const errors={
 offline:'Membership service unavailable. Please try again later.|അംഗത്വ സേവനം ഇപ്പോൾ ലഭ്യമല്ല.',
 invalid:'Check the required details and try again.|വിവരങ്ങൾ പരിശോധിക്കുക.',
 duplicate:'This member, receipt or service registration is already recorded.|അംഗത്വം, രസീത് അല്ലെങ്കിൽ അപേക്ഷ നേരത്തേ രേഖപ്പെടുത്തിയിട്ടുണ്ട്.',
 denied:'An approved membership and the correct account are required.|അംഗീകൃത അംഗത്വവും ശരിയായ അക്കൗണ്ടും ആവശ്യമാണ്.',
 changed:'Details changed. Refresh before continuing.|വിവരങ്ങൾ മാറിയിട്ടുണ്ട്. പേജ് വീണ്ടും തുറക്കുക.',
 guardian:'Guardian consent is required.|രക്ഷിതാവിന്റെ സമ്മതം ആവശ്യമാണ്.',
 age:'Check the age group and date of birth.|പ്രായവും ജനനത്തീയതിയും പരിശോധിക്കുക.',
 pdf:'Choose a PDF up to 2 MB.|2 MB വരെയുള്ള PDF തിരഞ്ഞെടുക്കുക.'
};
const services={employment:'Job registration|തൊഴിൽ രജിസ്ട്രേഷൻ',student:'Student support|വിദ്യാർത്ഥി സഹായം',social:'Social service|സാമൂഹിക സേവനം'};
const statusText={received:'Received|ലഭിച്ചു',review:'Under review|പരിശോധനയിൽ',matched:'Matched|അനുയോജ്യമായ അവസരം കണ്ടെത്തി',completed:'Completed|പൂർത്തിയായി'};
const fields={qualification:'Qualification|വിദ്യാഭ്യാസം',skills:'Skills|കഴിവുകൾ',interests:'Preferred jobs|തൊഴിൽ താൽപര്യങ്ങൾ',work_experience:'Experience|പ്രവൃത്തിപരിചയം',grade:'Class or course|ക്ലാസ് അല്ലെങ്കിൽ കോഴ്സ്',support:'Support requested|ആവശ്യമായ സഹായം'};
function download(url:string,name:string){const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function card(m){
 if(!m.approved)return;
 const img=new Image();img.src='/sjp-logo.webp?v=key2';await img.decode();await document.fonts.ready;
 const c=document.createElement('canvas');c.width=1080;c.height=680;
 const g=c.getContext('2d')!;
 function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function write(text,x,y,size,color='#103e34',width=950){
  g.fillStyle=color;g.font='700 '+size+'px Manrope, "Noto Sans Malayalam", sans-serif';g.fillText(text,x,y,width)
 }
 rect('#fffefa',0,0,1080,680);rect('#0a3b32',0,0,1080,183);rect('#e77c3e',0,183,1080,8);
 g.drawImage(img,29,50,166,83);
 write('Sadharan Janatha Parivar Party',214,83,44,'white',830);
 write('KERALA    /    MEMBERSHIP CARD',214,137,26,'#d7eae3');
 write(m.name,55,297,58);write(m.id,55,365,37);
 write('DISTRICT',55,463,23);write(m.district,55,517,35);
 write('MEMBER SINCE',680,463,23);write(m.approved.slice(0,10),680,517,35);
 rect('#eaf3ed',0,581,1080,99);write('For SJP membership only. Not a government ID.',55,642,26);
 c.toBlob(b=>{if(b)download(URL.createObjectURL(b),m.id+'.png')});
}
const offerEnd=Date.parse('2027-01-21T00:00:00+05:30');
export function MembershipPrice({pricing}: {pricing?:any}){
 const {t}=useSite();
 const [cost,setCost]=useState({early:Date.now()<offerEnd,regularFee:50});
 useEffect(()=>{
  if(pricing)return;
  const update=()=>fetch('/api/price',{cache:'no-store'}).then(r=>r.json()).then(v=>{
   if(typeof v.early==='boolean'&&Number.isInteger(v.regularFee))setCost(v);
  }).catch(()=>{});
  update();
  const left=offerEnd-Date.now();
  const timer=left>0&&left<2147483000?setTimeout(()=>{setCost(v=>({...v,early:false}));update()},left+100):undefined;
  return ()=>clearTimeout(timer);
 },[pricing]);
 const {early,regularFee}=pricing||cost;
 return <div className="membership-price">
  <strong>{t(early?'Early membership|പ്രത്യേക അംഗത്വ നിരക്ക്':'Membership fee|അംഗത്വ ഫീസ്')} ₹{early?20:regularFee}</strong>
  {early&&<span>{t('Through 20 January 2027|2027 ജനുവരി 20 വരെ')} · ₹{regularFee} {t('from 21 January|ജനുവരി 21 മുതൽ')}</span>}
 </div>
}
export function Portal({page}){
 const {t}=useSite(),nav=useNavigate(),loc=useLocation();
 const [data,set]=useState<any>(),[busy,wait]=useState(false),[error,err]=useState(''),[note,say]=useState(''),[student,change]=useState(false);
 const review=page===9;
 async function refresh(){
  const r=await fetch('/api/state'+(review?'?review=1':''),{cache:'no-store'});
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Error('offline');
  const d=await r.json();if(!Array.isArray(d.members))throw Error('offline');set(d)
 }
 useEffect(()=>{refresh().catch(()=>err('offline'))},[]);
 useEffect(()=>{
  if(!data?.early)return;
  const ms=offerEnd-Date.now();
  if(ms>0&&ms<2147483000){
   const timer=setTimeout(()=>refresh().catch(()=>err('offline')),ms+100);
   return ()=>clearTimeout(timer)
  }
 },[data?.early]);
 const submit=(action:string)=>async(e)=>{
  e.preventDefault();if(busy)return;const f=new FormData(e.currentTarget);wait(true);say('');err('');
  try{
   const r=await fetch('/api/'+action,{method:'POST',headers:{'X-SJP':'1'},body:f});
   if(!r.ok)throw Error((await r.json()).error);
   if(action==='resume'){download(URL.createObjectURL(await r.blob()),'resume.pdf');return}
   if(!(await r.json()).ok)throw Error('offline');
   if(action==='join'||action==='apply'){nav('/account');return}
   await refresh();say('Saved|സൂക്ഷിച്ചു')
  }catch(ex){err(ex.message||'offline')}finally{wait(false)}
 };
 const message=error?<p role="alert">{t(errors[error]||errors.offline)}</p>:note?<p role="status">{t(note)}</p>:null;
 const join=<Link className="btn" to="/membership">{t('Apply for membership|അംഗത്വത്തിന് അപേക്ഷിക്കുക')}</Link>;
 const account=<Link className="textlink" to="/account">{t('My memberships & ID cards|അംഗത്വവും ഐഡി കാർഡുകളും')}</Link>;
 if(!data)return <div className="memberBox">{error?<><p>{t(errors.offline)}</p>{location.origin!==site&&<a className="btn" href={site+loc.pathname}>{t('Open membership portal|അംഗത്വ പോർട്ടൽ തുറക്കുക')}</a>}</>:t('Checking membership…|അംഗത്വം പരിശോധിക്കുന്നു…')}</div>;
 const {members,applications,fee,cutoff,today,admin}=data;
 const kind=({2:'employment',3:'student',5:'social'})[page];
 const hidden=(name,value)=><input type="hidden" name={name} value={value}/>;
 const input=(key,title,max=80)=><label>{t(title)}<input name={key} required minLength={2} maxLength={max} pattern=".*[^ ].*"/></label>;
 const choice=(key,title)=><label>{t(title)}<select name={key} required defaultValue=""><option value="" disabled>—</option>{t(options[key]).split(',').map((x,i)=><option key={i} value={options[key].split('|')[0].split(',')[i]}>{x}</option>)}</select></label>;
 const next=new Date(Date.parse(cutoff)+86400000).toISOString().slice(0,10);
 const info=<><MembershipPrice pricing={data}/><p>{t('Membership fee|അംഗത്വ ഫീസ്')} <b>₹{fee}</b> {t('per person. After payment is verified you can download your ID card and apply for services. There is no separate job registration fee.|ഒരാൾക്ക്. പണം ലഭിച്ചതായി സ്ഥിരീകരിച്ചാൽ ഐഡി കാർഡ് ഡൗൺലോഡ് ചെയ്യാനും സേവനങ്ങൾക്ക് അപേക്ഷിക്കാനും കഴിയും. തൊഴിൽ രജിസ്ട്രേഷന് വേറെ ഫീസ് ഇല്ല.')}</p></>;
 if(!data.signed)return <div className="memberBox">{info}<a className="btn" target="_top" href={'/signin-with-chatgpt?return_to='+encodeURIComponent(page===7?'/account':loc.pathname)}>{t('Sign in with ChatGPT|ChatGPT വഴി പ്രവേശിക്കുക')}</a></div>;
 if(review&&!admin)return <p>{t('Administrator access required.|അഡ്മിൻ അനുമതി ആവശ്യമാണ്.')}</p>;
 if(page===14)return <div className="memberBox">{info}
 <p>{t('Apply in your own name. Students under 18 need a parent or guardian to confirm approval with the office.|സ്വന്തം പേരിൽ അപേക്ഷിക്കുക. 18 വയസ്സിൽ താഴെയുള്ളവർക്ക് രക്ഷിതാവിന്റെ സമ്മതം ഓഫീസിൽ സ്ഥിരീകരിക്കണം.')}</p>
 <form onSubmit={submit('join')}>
 <fieldset disabled={busy}><legend>{t('Who is joining?|ആർക്കാണ് അംഗത്വം?')}</legend>
 <div className="row">{[false,true].map(v=><label key={String(v)}><input type="radio" name="kind" value={v?'student':'adult'} checked={student===v} onChange={()=>change(v)}/> {t(v?'Student under 18|18 വയസ്സിൽ താഴെയുള്ള വിദ്യാർത്ഥി':'Adult 18+|18 വയസ്സ് തികഞ്ഞവർ')}</label>)}</div>
 <div className="fields" key={String(student)}>
 {input('name',student?'Student’s full name|വിദ്യാർത്ഥിയുടെ പേര്':'Full name|പൂർണ്ണനാമം')}
 <label>{t('Date of birth|ജനനത്തീയതി')}<input type="date" name="dob" min={student?next:'1900-01-01'} max={student?today:cutoff} required/></label>
 {choice('district','District|ജില്ല')}
 <label>{t(student?'Guardian mobile number|രക്ഷിതാവിന്റെ മൊബൈൽ നമ്പർ':'Mobile number|മൊബൈൽ നമ്പർ')} (+91)<input type="tel" name="phone" required pattern="[6-9][0-9]{9}" maxLength={10}/></label>
 {student&&input('guardian','Parent or guardian name|രക്ഷിതാവിന്റെ പേര്')}
 </div>
 {student&&<label><input type="checkbox" name="guardianConsent" required/> {t('I have permission to share my guardian’s contact details. The office will verify their consent before activation.|രക്ഷിതാവിന്റെ ഫോൺ നമ്പർ നൽകാൻ അനുമതിയുണ്ട്. അംഗത്വം സജീവമാക്കുന്നതിന് മുമ്പ് ഓഫീസ് സമ്മതം സ്ഥിരീകരിക്കും.')}</label>}
 {hidden('fee',fee)}
 <p><label><input type="checkbox" name="consent" required/> {t('I accept the terms and consent to the use of these details for membership and services.|അംഗത്വത്തിനും സേവനങ്ങൾക്കും വിവരങ്ങൾ ഉപയോഗിക്കാൻ സമ്മതിക്കുന്നു. വ്യവസ്ഥകൾ അംഗീകരിക്കുന്നു.')}</label> <Link target="_blank" to="/terms">{t('Terms|നിബന്ധനകൾ')}</Link> · <Link target="_blank" to="/privacy">{t('Privacy|സ്വകാര്യത')}</Link></p>
 <p>{t('No money is collected online. Contact the office with your application number to arrange payment.|ഓൺലൈനായി പണം ഈടാക്കില്ല. ഫീസ് അടയ്ക്കാൻ അപേക്ഷ നമ്പറുമായി ഓഫീസിനെ ബന്ധപ്പെടുക.')}</p>
 <button className="btn">{t('Submit membership application|അംഗത്വ അപേക്ഷ സമർപ്പിക്കുക')}</button>
 </fieldset></form>{message}{account}</div>;
 if(kind){
  const eligible=members.filter(m=>m.approved&&(kind==='social'||(kind==='employment'?m.dob<=cutoff:m.dob>cutoff)));
  return <div className="memberBox" id="register">
  <h2>{t(services[kind])}</h2>
  <p>{t(kind==='employment'?'For active members aged 18 or older. Registration does not guarantee employment.|18 വയസ്സ് തികഞ്ഞ അംഗങ്ങൾക്ക്. ജോലി ഉറപ്പില്ല.':kind==='student'?'For students under 18 with guardian approval.|രക്ഷിതാവിന്റെ സമ്മതമുള്ള 18 വയസ്സിൽ താഴെയുള്ള വിദ്യാർത്ഥികൾക്ക്.':'For active members.|സജീവ അംഗങ്ങൾക്ക്.')}</p>
  {!eligible.length&&<><p><LockKeyhole size={17}/> {t('You need an approved membership in the correct age group.|ശരിയായ പ്രായവിഭാഗത്തിൽ അംഗീകൃത അംഗത്വം ആവശ്യമാണ്.')}</p>{info}<div className="row">{join}{account}</div></>}
  {eligible.map(m=>{
   const existing=applications.find(a=>a.member===m.id&&a.kind===kind);
   return <div className="memberRow" key={m.id}><h3>{m.name}</h3>
   {existing?<p>{existing.id} · {t(statusText[existing.status])}</p>:<form onSubmit={submit('apply')}>
   {hidden('member',m.id)}{hidden('kind',kind)}
   {kind==='employment'?<>
   <div className="fields">{choice('qualification',fields.qualification)}{choice('work_experience',fields.work_experience)}{input('skills',fields.skills,400)}{input('interests',fields.interests,400)}</div>
   <label>{t('Optional résumé|ബയോഡാറ്റ (നിർബന്ധമില്ല)')} · PDF ≤ 2 MB<input type="file" name="resume" accept="application/pdf"/></label>
   </>:<>{kind==='student'&&input('grade',fields.grade)}<label>{t(fields.support)}<textarea name="support" maxLength={400} required/></label></>}
   <button className="btn" disabled={busy}>{t('Submit application|അപേക്ഷ സമർപ്പിക്കുക')}</button></form>}</div>
  })}{message}{eligible.length>0&&account}</div>
 }
 return <div className="memberBox">
 <div className="row">{review?account:join}{admin&&!review&&<Link className="textlink" to="/dashboard">{t('Admin review|അഡ്മിൻ പരിശോധന')}</Link>}<a target="_top" href="/signout-with-chatgpt?return_to=%2F">{t('Sign out|പുറത്തുകടക്കുക')}</a></div>
 {review&&<form className="memberRow" onSubmit={submit('fee')}><MembershipPrice pricing={data}/><label>{t('Regular fee from 21 January 2027 (₹)|2027 ജനുവരി 21 മുതലുള്ള സാധാരണ ഫീസ് (₹)')}<input type="number" name="fee" defaultValue={data.regularFee} min="1" max="100000" required/></label><button className="btn" disabled={busy}>{t('Save fee|ഫീസ് മാറ്റുക')}</button></form>}
 {message}
 {!members.length&&<p>{t('No applications yet.|ഇതുവരെ അപേക്ഷകളില്ല.')}</p>}
 {members.map(m=><div key={m.id} className="memberRow">
 <small>{m.id} · {m.district}</small>
 <h3>{m.name}</h3>
 <p>{t('Membership|അംഗത്വം')} · ₹{m.fee} · <strong>{t(m.approved?'Active|സജീവം':m.guardian?'Awaiting guardian approval and payment verification|രക്ഷിതാവിന്റെ സമ്മതവും ഫീസ് സ്ഥിരീകരണവും കാത്തിരിക്കുന്നു':'Awaiting payment verification|ഫീസ് സ്ഥിരീകരണം കാത്തിരിക്കുന്നു')}</strong></p>
 {review&&<p>{m.dob} · {m.guardian&&t('Guardian|രക്ഷിതാവ്')+' '+m.guardian+' · '}{m.phone}</p>}
 {!m.approved&&(!review?<><p>{t('Call the office with the reference above to arrange payment. After verification, return here to download your card.|ഫീസ് അടയ്ക്കാൻ മുകളിലെ നമ്പറുമായി ഓഫീസിൽ ബന്ധപ്പെടുക. സ്ഥിരീകരിച്ചശേഷം ഇവിടെ കാർഡ് ലഭിക്കും.')}</p>
 {m.guardian&&<p>{t('Your guardian must confirm consent directly with the office before activation.|അംഗത്വം സജീവമാക്കുന്നതിന് മുമ്പ് രക്ഷിതാവ് ഓഫീസിൽ നേരിട്ട് സമ്മതം അറിയിക്കണം.')}</p>}
 <a className="textlink" href="tel:+918075005115">+91 80750 05115</a></>:<form onSubmit={submit('approve')}>
 {hidden('member',m.id)}{hidden('fee',m.fee)}
 <label>{t('Payment receipt or transaction reference|പണം അടച്ച രസീത് നമ്പർ')}<input name="receipt" minLength={3} maxLength={64} required/></label>
 {m.guardian&&<p><label><input required name="guardianVerified" type="checkbox"/> {t('I contacted the guardian and verified their approval for this student.|രക്ഷിതാവുമായി ബന്ധപ്പെട്ട് സമ്മതം സ്ഥിരീകരിച്ചു.')}</label></p>}
 <label><input type="checkbox" required name="verified"/> {t('I verified payment of|ലഭിച്ചതായി സ്ഥിരീകരിക്കുന്നു')} ₹{m.fee}</label>
 <button className="btn" disabled={busy}>{t('Activate membership|അംഗത്വം സജീവമാക്കുക')}</button></form>)}
 {m.approved&&!review&&<div className="row"><button className="btn" onClick={()=>card(m).catch(()=>err('offline'))}><Download size={18}/>{t('Download ID card|ഐഡി കാർഡ് ഡൗൺലോഡ് ചെയ്യുക')}</button>
 <Link className="textlink" to={m.dob<=cutoff?'/employment':'/student-welfare'}>{t(services[m.dob<=cutoff?'employment':'student'])}</Link>
 <Link className="textlink" to="/social-service">{t(services.social)}</Link></div>}
 {applications.filter(a=>a.member===m.id).map(a=><div key={a.id} className="memberRow"><b>{t(services[a.kind])} · {t(statusText[a.status])}</b><p>{a.id}</p>
 {review&&<>{Object.entries(JSON.parse(a.details)).map(([k,v])=>k==='resume'?<form key={k} onSubmit={submit('resume')}>{hidden('app',a.id)}<button className="textlink" disabled={busy}>{t('Download résumé|ബയോഡാറ്റ ഡൗൺലോഡ് ചെയ്യുക')}</button></form>:<p key={k}>{t(fields[k])} · {String(v)}</p>)}
 <form onSubmit={submit('status')}>{hidden('app',a.id)}<select name="status" defaultValue={a.status}>{Object.keys(statusText).map(k=><option key={k} value={k}>{t(statusText[k])}</option>)}</select><button className="btn" disabled={busy}>{t('Update status|നില മാറ്റുക')}</button></form></>}
 </div>)}
 </div>)}
 </div>
}
