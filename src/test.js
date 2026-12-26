const fs=require('fs'),core=fs.readFileSync(__dirname+'/core.js','utf8');
const c=new Function(core+';return{tides,sun,moon,newMoon,world,P,H,D,tm,readOpenMeteo,combine,rating}')();
const html=fs.readFileSync(__dirname+'/../index.html','utf8'),EX=c.tides(html.match(/id="tides">([^<]*)/)[1]);
for(const s of['2026-12-26','2026-12-31','2027-01-07','2027-07-01','2029-12-30']){const t=c.P(s+'T00:00'),u=c.sun(t);console.log(s,EX.filter(e=>e.t>=t&&e.t<t+c.D).map(e=>(e.k?'H':'L')+c.tm(e.t)+' '+e.h.toFixed(1)).join(', '),'| sun',c.tm(u.sr),c.tm(u.ss),c.moon(t).name,c.moon(t).pts)}
let bad=0;for(let i=1;i<EX.length;i++)if(EX[i].k===EX[i-1].k)bad++;console.log('non-alternating tides',bad,'moon pts Jan 5-10',[5,6,7,8,9,10].map(x=>c.moon(c.P('2027-01-'+String(x).padStart(2,0)+'T00:00')).pts).join());
const mk=(s,v)=>{const t=c.P(s+'T00:00'),rows=[];for(let i=-72;i<48;i++)rows.push({t:t+i*c.H,rain:0,code:3,temp:18,seaLo:1,sst:17,...v});return c.world({rows},EX).day(t,t-1)};
let d=mk('2027-01-04',{swell:1,per:14,sdir:180,wind:18,wdir:180,gust:31,sea:2.9});console.log('4 Jan surf (want 6, 11:48-13:48)',c.rating(d.a.surf),c.tm(d.a.surf.x),c.tm(d.a.surf.y),'fish warning, rating:',d.a.beach.stop,c.rating(d.a.beach));
d=mk('2026-12-27',{swell:1.2,per:9,sdir:180,wind:8,wdir:112,gust:18,sea:1.3});console.log('27 Dec fish (want 6, 19:12-22:12)',c.rating(d.a.beach),c.tm(d.a.beach.x),c.tm(d.a.beach.y),'boat',c.rating(d.a.fish),c.tm(d.a.fish.x),c.tm(d.a.fish.y),d.a.fish.why);
d=mk('2027-01-04',{swell:1,per:14,sdir:180,wind:18,wdir:180,gust:31,sea:2.9});console.log('4 Jan boat (want 1)',c.rating(d.a.fish),d.a.fish.stop);
d=mk('2026-12-31',{swell:1,per:9,sdir:180,wind:5,wdir:0,gust:8,sea:.8});console.log('31 Dec calm, 1.4 h window (want 6)',c.rating(d.a.fish),c.tm(d.a.fish.x));
d=mk('2026-12-30',{swell:.5,per:9,sdir:180,wind:5,wdir:180,gust:9,sea:0.5,temp:25,sst:18});console.log('Swim 25 air, 18 sea, 5 kn, 0.5 m (want 10)',c.rating(d.a.swim));
d=mk('2026-12-30',{swell:.5,per:9,sdir:180,wind:5,wdir:180,gust:9,sea:1.6,temp:25,sst:18});console.log('Swim 25 air, 18 sea, 5 kn, 1.6 m (want 8)',c.rating(d.a.swim));
d=mk('2026-12-30',{swell:.5,per:9,sdir:180,wind:5,wdir:180,gust:9,sea:2.1,temp:25,sst:18});console.log('Swim 25 air, 18 sea, 5 kn, 2.1 m (want 6)',c.rating(d.a.swim));
d=mk('2026-12-30',{swell:.5,per:9,sdir:180,wind:5,wdir:180,gust:9,sea:2.6,temp:25,sst:18});console.log('Swim 25 air, 18 sea, 5 kn, 2.6 m (want 4)',c.rating(d.a.swim));
d=mk('2026-12-30',{swell:.5,per:9,sdir:180,wind:12,wdir:180,gust:16,sea:1.2,temp:22,sst:18});console.log('Swim 22 air, 18 sea, 12 kn, 1.2 m (want 5)',c.rating(d.a.swim));
