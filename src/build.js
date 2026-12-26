// node build.js <folder of downloads>: writes ../index.html
const fs=require('fs'),dir=process.argv[2],rd=f=>fs.readFileSync(dir+'/'+f,'utf8');
const days=[];let start='2026-12-23';
for(const y of [2026,2027,2028,2029])rd(`n${y}.csv`).split(/\r?\n/).slice(3).forEach(l=>{const c=l.split(',');if(c.length<8)return;const iso=`${c[3]}-${c[2].padStart(2,'0')}-${c[0].padStart(2,'0')}`;if(iso<start)return;let s='';for(let i=4;i<c.length;i+=2)if(c[i]&&c[i].trim())s+=c[i].trim().replace(':','')+String(Math.round(+c[i+1]*10)).padStart(2,'0');days.push(s)});
const tide=start+'\n'+days.join('|');
const core=fs.readFileSync(__dirname+'/core.js','utf8'),api=new Function(core+';return{readMet,readOpenMeteo,combine,KEYS,nz}')();
const f=api.combine(api.readMet(JSON.parse(rd('met.json'))),'met',JSON.parse(rd('m.json')),JSON.parse(rd('m2.json')),api.nz(fs.statSync(dir+'/met.json').mtimeMs));
const snap={at:f.at,src:f.src,gustEst:f.gustEst,t0:f.rows[0].t,rows:Object.fromEntries(api.KEYS.map(k=>[k,f.rows.map(r=>r[k]==null?null:Math.round(r[k]*100)/100)]))};
f.rows.forEach((r,i)=>{if(r.t!==snap.t0+i*36e5)throw Error('gap')});
let p=fs.readFileSync(__dirname+'/page.html','utf8');
const put=(k,v)=>{p=p.split(k).join(v)};
put('/*CORE*/',core);put('/*UI*/',fs.readFileSync(__dirname+'/ui.js','utf8'));put('__TIDES__',tide);put('__SNAP__',JSON.stringify(snap));
fs.writeFileSync(__dirname+'/../index.html',p);console.log(days.length,'tide days;',f.rows.length,'hours;',p.length,'bytes');
