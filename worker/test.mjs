import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker,{dates} from './index.js';
const db=new DatabaseSync(':memory:');
for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+f,'utf8'));
const env={SJP_ADMIN_EMAIL:'office@example.invalid',DB:{prepare(sql){
 const q=db.prepare(sql);return {bind:(...args)=>({first:()=>q.get(...args),all:()=>({results:q.all(...args)}),run:()=>({meta:q.run(...args)})})};
}}};
async function call(user,route,body=null,status=200){
 const headers={Origin:'https://test.invalid','X-SJP':'1','oai-authenticated-user-id':user,'oai-authenticated-user-email':user+'@example.invalid'};
 const data=new FormData();for(const [k,v] of Object.entries(body||{}))data.set(k,v);
 const res=await worker.fetch(new Request('https://test.invalid/api/'+route,{headers,method:body?'POST':'GET',body:body?data:null}),env);
 const out=await res.json();assert.equal(res.status,status,route+' '+JSON.stringify(out));return out
}
const {cutoff}=dates(), young=new Date(Date.parse(cutoff)+86400000).toISOString().slice(0,10);
const adult={name:'Example Adult',dob:cutoff,kind:'adult',phone:'9000000000',district:'Kozhikode',fee:100,consent:'on'};
const child={...adult,kind:'student',name:'Example Student',dob:young,guardian:'Example Guardian',guardianConsent:'on'};
await call('','join',adult,401);
await call('a','join',{...adult,dob:young},400);
await call('s','join',{...child,dob:cutoff},400);
await call('s','join',{...child,guardianConsent:''},400);
await call('a','join',adult);await call('s','join',child);
await call('a','join',adult,409);
const a=(await call('a','state')).members[0],s=(await call('s','state')).members[0];
assert.equal((await call('a','state?review=1')).members.length,1);
assert.equal((await call('office','state?review=1')).members.length,2);
const pay={member:a.id,verified:'on',fee:100,receipt:'TEST1'},studentPay={...pay,member:s.id,receipt:'TEST2'};
const job={member:a.id,kind:'employment',qualification:'Primary',interests:'Test',skills:'Test',work_experience:'Fresher'};
const study={member:s.id,kind:'student',grade:'12',support:'Books'};
await call('a','approve',pay,403);await call('a','apply',job,403);
await call('s','apply',study,403);
await call('office','approve',studentPay,400);
await call('office','fee',{fee:150});
assert.equal((await call('a','state')).members[0].fee,100);
await call('office','approve',pay);
await call('office','approve',{...studentPay,guardianVerified:'on',receipt:'TEST1'},409);
await call('office','approve',{...studentPay,guardianVerified:'on'});
await call('a','apply',job);await call('s','apply',study);
await call('a','apply',{kind:'social',member:a.id,support:'Volunteer'});
await call('a','apply',job,409);
await call('s','apply',{...job,member:s.id},403);
await call('a','apply',{...study,member:a.id},403);
await call('s','apply',job,403);
await call('b','join',adult,409);await call('b','join',{...adult,fee:150});
assert.equal((await call('b','state')).members[0].fee,150);
assert.equal((await call('s','state')).applications.length,1);
assert.ok((await call('a','state')).members[0].approved);
console.log('PASS: memberships, age boundaries, guardian approval, fee changes, payment verification, access control, submission, duplicates and storage');
