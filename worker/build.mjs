import fs from 'node:fs';
const assets={};
for(const name of fs.readdirSync('dist',{recursive:true})){
 const file='dist/'+name;
 if(fs.statSync(file).isFile())assets['/'+name]=fs.readFileSync(file).toString('base64');
}
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('worker/index.js','utf8').replace('export function dates','function dates'));
fs.mkdirSync('dist/.openai',{recursive:true});
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.cpSync('drizzle','dist/.openai/drizzle',{recursive:true});
