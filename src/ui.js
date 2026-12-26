const $=i=>document.getElementById(i),TOP=['surf','fish','swim','dive','camp'],A=[...TOP,'beach'],NAME={surf:'Surf',fish:'Boat',beach:'Surfcast',swim:'Swim',dive:'Dive',camp:'Camp'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const EX=tides($('tides').textContent),S0=JSON.parse($('snap').textContent),now=()=>nz(Date.now());
const SNAP={at:S0.at,src:S0.src,gustEst:S0.gustEst,rows:S0.rows.temp.map((_,i)=>{const r={t:S0.t0+i*H};KEYS.forEach(k=>r[k]=S0.rows[k][i]);return r})};
let fc=SNAP,isLive=false,sel=0,DAYS=[];
try{const c=JSON.parse(localStorage.getItem('whangaehu-2'));if(c&&c.at>SNAP.at&&Array.isArray(c.rows))fc=c}catch{}
const T0=()=>Math.floor(now()/D)*D;
function build(){const w=world(fc,EX),N=now(),t0=T0();DAYS=[];for(let i=0;i<10;i++){const d=w.day(t0+i*D,N);if(d.w.beach.length&&(i<7||A.some(a=>d.a[a].s!=null)))DAYS.push(d)}sel=Math.min(sel,Math.max(0,DAYS.length-1))}
const nameOf=d=>{const n=Math.round((d.t0-T0())/D);return n===0?'Today':n===1?'Tomorrow':fmt(d.t0,{weekday:'long'})};
const num=x=>rating(x)??'–';
// Rating colours: 8 to 10 green, 6 and 7 blue, 4 and 5 yellow, 1 to 3 red.
const tier=n=>n==null?'':n>7?'q-g':n>5?'q-b':n>3?'q-y':'q-r',hue=x=>`<span class="q ${tier(rating(x))}">${num(x)}</span>`;
const known=d=>A.some(a=>d.a[a].s!=null);
// Weather words and icons, from the WMO code
const wx=x=>x==null?'No forecast':x>=95?'Thunderstorms':x>=80?'Showers':x>=61?'Rain':x>=51?'Light rain':x>=45?'Fog':x>=3?'Cloudy':x>=2?'Part cloud':x>=1?'Mostly fine':'Fine';
const CLD='<path d="M7 19h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 10.6 4.2 4.2 0 0 0 7 19Z"/>',CLR='<path d="M7 15h10a3.6 3.6 0 0 0 .5-7.15A5 5 0 0 0 7.9 7.4 3.8 3.8 0 0 0 7 15Z"/>';
const ICON={sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',part:'<path d="M9 2v1.8M3.3 4.3l1.3 1.3M1.5 10h1.8M14.7 4.3l-1.3 1.3M5.2 11.2A4 4 0 1 1 12.6 8"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .4-6.97A4.8 4.8 0 0 0 8.8 12.7 3.7 3.7 0 0 0 9 20Z"/>',cloud:CLD,rain:CLR+'<path d="M8.5 18l-1 3M12.5 18l-1 3M16.5 18l-1 3"/>',storm:CLR+'<path d="M12.8 15.5l-2.3 3.4h3l-2 3.4"/>',fog:CLR+'<path d="M5 18.3h14M7.5 21.3h9"/>'};
const icon=x=>x==null?'':`<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="${wx(x)}">${ICON[x>=95?'storm':x>=51?'rain':x>=45?'fog':x>=3?'cloud':x>=2?'part':'sun']}</svg>`;
function draw(){
 const d=DAYS[sel];if(!d){$('head').textContent='No tides stored';$('main').hidden=true;return}
 const nm=nameOf(d),age=(now()-fc.at)/D,near=Math.round((d.t0-T0())/D)<2;
 $('src').textContent=isLive?'Live, updated '+tm(fc.at):'Not live: forecast from '+(age<1&&Math.floor(fc.at/D)*D===T0()?'':fmt(fc.at,{day:'numeric',month:'short'})+', ')+tm(fc.at);
 $('head').textContent=nm;$('when').textContent=fmt(d.t0,near?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'long'});
 $('rates').innerHTML=['surf','fish','beach','swim','dive','camp'].map(a=>`<div><dt>${NAME[a]}</dt><dd>${hue(d.a[a])}</dd></div>`).join('');
 $('days').innerHTML=DAYS.map((x,i)=>{const q=!known(x)?'Tides only':`Surf ${hue(x.a.surf)}<br>Boat ${hue(x.a.fish)}`;return`<button id="d${i}" aria-pressed="${i===sel}">${i===0?'Today':fmt(x.t0,{weekday:'short'})}<b>${fmt(x.t0,{day:'numeric'})}${icon(x.v.sky)}</b>${q}</button>`}).join('');
 $('sh').textContent=near?nm+'’s ratings':nm+' ratings';
 $('acts').innerHTML=A.map(a=>{const x=d.a[a],n=rating(x),why=x.none?a==='fish'?'No low tide window between 8 am and 6 pm':'No daylight window at the right tide':x.s==null?'No rating: a needed forecast is missing':x.why,st=x.stats?`<dl class="st">${x.stats.map(q=>`<div><dt>${q[0]}</dt><dd class="n">${q[1]}</dd></div>`).join('')}</dl>`:'',
  // A warning that repeats the start of the reason is shown once
  dup=x.stop&&why.startsWith(x.stop),rest=dup?why.slice(x.stop.length):why;
  return`<div class="a ${a} ${tier(n)}"><h3>${NAME[a]}</h3><div class="p" role="img" aria-label="${n==null?'No rating':n+' out of 10'}">${[...Array(10).keys()].map(i=>`<i class="${n!=null&&i<n?'on':''}"></i>`).join('')}</div><span class="n">${hue(x)}</span><p>${x.none?'':`<b>${a==='camp'?'Through the night':span(x.x,x.y)}</b>${x.over?' (passed)':''}${a==='fish'?`, ${+x.hrs.toFixed(1)} h around low tide`:''}. `}${x.stop?`<b class="r">${esc(x.stop)}</b>${dup?'':'. '}`:''}${rest?esc(rest)+'.':''}${a==='dive'?' Visibility not known: check at the beach.':a==='fish'?` Launch call is yours.${d.w.fish.length>1?' Also a low tide window '+d.w.fish.filter(w=>w[0]!==x.x).map(w=>span(...w)).join(', ')+'.':''}`:''}</p>${st}</div>`}).join('');
 const v=d.v,R=(p,u,f=Math.round)=>p?(f(p[0])===f(p[1])?f(p[0]):f(p[0])+' to '+f(p[1]))+u:'No forecast',ex=EX.filter(e=>e.t>=d.t0&&e.t<d.t0+D),c=v.noon||{},est=fc.gustEst?' (estimate)':'';
 const row=(t,n,s)=>`<div><dt>${t}</dt><dd><span class="n">${n}</span><small>${s}</small></dd></div>`,tide=k=>row(k?'High tide':'Low tide',ex.filter(e=>e.k===k).map(e=>tm(e.t)).join('<br>'),ex.filter(e=>e.k===k).map(e=>m1(e.h)).join(' and '));
 $('ch').textContent=near?nm+'’s conditions':nm+' conditions';
 // Weather row, with the table through the day behind a tap
 const dry=!known(d)||!v.temp;$('wx').hidden=dry;$('why').hidden=!dry;$('why').textContent='Tides only. No weather forecast for this day yet.';
 if(!dry){const cell=(a,b)=>`<span><b>${a}</b>${b}</span>`,uv=v.uv==null?null:Math.round(v.uv);
  $('wxs').innerHTML=`<span class="k0">${icon(v.sky)}${cell(R(v.temp,'°').replace(' to ','–'),wx(v.sky))}</span>`+cell(v.wind?`${kn(v.wind[1])} ${dn(c.wdir)}`:'No forecast',v.gust?'Gusts '+kn(v.gust[1]):'Wind')+cell(v.rain==null?'No forecast':v.rain<.2?'Dry':(v.rain<10?v.rain.toFixed(1):Math.round(v.rain))+' mm','Rain')+cell(uv??'–',uv==null?'No UV yet':'UV '+(uv<3?'low':uv<6?'moderate':uv<8?'high':uv<11?'very high':'extreme'));
  const T=[9,12,15,18].map(h=>d.hr[h]),no='<td>–</td>',tr=(n,f)=>`<tr><th scope="row">${n}</th>${T.map((h,i)=>f(h,i)??no).join('')}</tr>`,sum=t=>{const q=d.hr.filter(h=>h.t>=t&&h.t<t+3*H&&h.rain!=null);return q.length===3?q.reduce((x,h)=>x+h.rain,0):null};
  $('wxt').innerHTML=`<tr><td></td>${T.map(h=>`<th scope="col">${tm(h.t).replace(':00','').replace('12 pm','Noon')}</th>`).join('')}</tr>`+tr('Sky',h=>h.code==null?null:`<td>${icon(h.code)}</td>`)+tr('Temp',h=>h.temp==null?null:`<td>${Math.round(h.temp)}°</td>`)+tr('Rain, mm',h=>{const x=sum(h.t);return x==null?null:`<td>${x<.1?0:x.toFixed(1)}</td>`})+tr('Humidity',h=>h.hum==null?null:`<td>${Math.round(h.hum)}%</td>`)+tr('UV',h=>h.uv==null?null:`<td>${Math.round(h.uv)}</td>`);
  $('wxn').textContent='Rain is the total for the 3 hours from each time.'+($('wxt').textContent.includes('–')?' A dash means the current weather source has no figure for that time.':'')}
 $('cond').innerHTML=row('Swell',R(v.sea,lenU(),x=>len(x).toFixed(1)),v.sea&&c.sdir!=null?`from the ${dn(c.sdir)} at ${Math.round(c.per)} s`:'')
 +row('Wind',R(v.wind,spdU(),x=>Math.round(spd(x))),v.gust?`${dn(c.wdir)}${c.t!=null?' at '+tm(c.t).replace(':00',''):''}, gusts to ${kn(v.gust[1])}${est}`:'')
 +tide(1)+tide(0)
 +row('Weather',v.temp?R(v.temp,'°'):'No forecast',v.temp?wx(v.sky)+(v.rain!=null?', '+(v.rain<.2?'dry':v.rain.toFixed(1)+' mm'):''):'')
 +row('UV index',v.uv==null?'No forecast':Math.round(v.uv),v.uv==null?'':v.uv>=3?'cover up, sunscreen on':'low')
 +row('Water',v.sst==null?'No forecast':Math.round(v.sst)+'°','at the surface')
 +row('Sun',tm(d.sr),'sets '+tm(d.ss))+row('Moon',d.moon.name,Math.round((1-Math.cos(2*Math.PI*d.moon.p))*50)+'% lit');
 const F=DAYS.filter(known),bar=(x,a)=>{const q=rating(x.a[a]);return q==null?'<span>No rating</span>':a==='surf'?`<i class="${tier(q)}" style="width:${q*8.5}%"></i><span class="q ${tier(q)}">${q}</span>`:`<span class="q ${tier(q)}">${q}</span><i class="${tier(q)}" style="width:${q*8.5}%"></i>`};
 $('mirror').innerHTML='<strong>Boat</strong><span></span><strong>Surf</strong>'+F.map(x=>`<div class="l">${bar(x,'fish')}</div><button data-i="${DAYS.indexOf(x)}">${fmt(x.t0,{weekday:'short'})} ${fmt(x.t0,{day:'numeric'})}</button><div>${bar(x,'surf')}</div>`).join('')+'<em>Tap a day to see the conditions.</em>';
 $('prov').textContent=(isLive?'Live now. ':'This copy could not reach live data, so it is showing a saved forecast. ')+'Waves are the GFS and ECMWF models from Open-Meteo. '+(fc.src==='met'?'Weather is from MET Norway, which gives no gusts here, so gusts are the average wind plus 50%. It also gives no past rain, so the heavy rain warning is only partly checked.':'Weather is from Open-Meteo.');
 scene(d);$('hs').textContent='Highest swell, '+(UNIT.ft?'feet':'metres');$('hw').textContent='Highest wind, with gusts above, '+(UNIT.kph?'kph':'knots');
 const cv=(k,u)=>x=>x.v[k]&&x.v[k].map(u);bars('cs',F,cv('sea',len),null,UNIT.ft?10:3.2,UNIT.ft?3:1,x=>x.toFixed(1));bars('cw',F,cv('wind',spd),cv('gust',spd),UNIT.kph?60:30,UNIT.kph?20:10,Math.round)}
// The day chart. All rows share one time axis, with names in the space left of midnight.
let only=null,geo=null,cur=null;
const tideAt=t=>{for(let i=1;i<EX.length;i++)if(EX[i].t>=t&&EX[i-1].t<=t){const a=EX[i-1],b=EX[i];return{h:a.h+(b.h-a.h)*(1-Math.cos(Math.PI*(t-a.t)/(b.t-a.t)))/2,up:b.k}}return{h:.9,up:1}};
const barTime=(a,b)=>span(a,b).replace(/:00/g,'');
function scene(d){
 const el=$('scene'),W=el.clientWidth,G=W<600?92:120,X=t=>G+(t-d.t0)/D*(W-G),list=only?[only]:A.filter(a=>a!=='camp'),S0=10+list.length*26,Y=h=>S0+126-h/1.9*62,TB=S0+184,row=50,Ht=TB+2*row+26,end=d.t0+D;
 el.style.height=Ht+'px';el.setAttribute('viewBox',`0 0 ${W} ${Ht}`);
 const N=now(),today=N>=d.t0&&N<end,sr=X(d.sr),ss=X(d.ss),tx=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o}>${s}</text>`;
 let p='';const from=d.t0-G/(W-G)*D;for(let i=0;i<=120;i++){const t=from+(end-from)*i/120;p+=(i?'L':'M')+X(t).toFixed(1)+' '+Y(tideAt(t).h).toFixed(1)}
 let g=`<rect width="${W}" height="${Ht}" fill="var(--sky)"/><rect width="${sr}" height="${TB}" fill="var(--night)"/><rect x="${ss}" width="${W-ss}" height="${TB}" fill="var(--night)"/>`;
 let bars='',cols='';
 list.forEach((a,i)=>{const y=10+i*26,c='var(--bar)',x=d.a[a],all=d.all[a]||[x];
  bars+=tx(12,y+15,NAME[a]);
  if(x.none){bars+=tx(G,y+15,'No window today');return}
  all.forEach(q=>{const best=q.x===x.x,x1=Math.max(G,X(q.x)),x2=Math.min(W,X(q.y));if(x2<=G||x1>=W)return;const w=Math.max(18,x2-x1),l=Math.min(x1,W-w),op=x.over?.45:best?1:.6;
   if(['surf','fish','beach'].includes(a)&&best&&!x.over)cols+=`<path d="M${x1} ${y+20}H${x2}V${TB}H${x1}Z" fill="${c}" opacity="${only?.28:.16}"/>`;
   bars+=`<rect x="${l}" y="${y}" width="${w}" height="20" rx="4" fill="${c}" opacity="${op}"/>`+tx(l+w/2,y+15,num(q),'class="v" text-anchor="middle"');
   if(!best)return;
   const others=all.filter(o=>o!==q).map(o=>[X(o.x),X(o.y)]),R0=Math.min(W,...others.filter(o=>o[0]>=l).map(o=>o[0])),L0=Math.max(G,...others.filter(o=>o[1]<=l+w).map(o=>o[1])),rr=R0-l-w-10,lr=l-L0-10;
   let s=barTime(q.x,q.y)+(x.over?', passed':'');const need=()=>s.length*6.5;if(need()>Math.max(rr,lr))s=s.replace(/ [ap]m (?=to)/,' ');if(need()>Math.max(rr,lr))s=s.replace(/ [ap]m/g,'');if(need()>Math.max(rr,lr))s='';
   if(s)bars+=rr>=lr?tx(l+w+5,y+15,s):tx(l-5,y+15,s,'text-anchor="end"')})});
 g+=cols+bars;
 // Sunrise and sunset where the background changes
 g+=tx(sr-5,S0+20,'Sunrise','text-anchor="end"')+tx(sr-5,S0+35,tm(d.sr),'text-anchor="end"');
 const nx=today?X(N):-1,near=nx>ss-95&&nx<ss,sx=near&&nx>ss-55?nx-5:ss-5,sy=near?10:0;g+=tx(sx,S0+20+sy,'Sunset','text-anchor="end"')+tx(sx,S0+35+sy,tm(d.ss),'text-anchor="end"');
 g+=`<path d="${p}V${TB}H0Z" fill="var(--sea)"/><path d="${p}" fill="none" stroke="#fff" stroke-width="3"/>`;
 g+=tx(12,TB-12,'Tide','class="t"');
 EX.filter(e=>e.t>=d.t0&&e.t<end).forEach(e=>{const x=Math.max(G-14,Math.min(W-30,X(e.t))),y=Y(e.h);
  // A high tide too near the edge to fit under the curve is labelled above it
  if(e.k&&Math.abs(x-X(e.t))>6){const r=x>W/2,o=r?'text-anchor="end"':'',ex=r?W-4:G-34;g+=tx(ex,y-24,tm(e.t),o)+tx(ex,y-9,'High '+m1(e.h),o);return}
  [e.k?'High':'Low',tm(e.t),m1(e.h)].forEach((s,i)=>g+=tx(x,y+19+i*15,s,'class="t" text-anchor="middle"'))});
 // Wind and swell, hour by hour
 g+=`<rect y="${TB}" width="${W}" height="${Ht-TB}" fill="var(--deep)"/>`;
 [[6,'6 am'],[12,'Noon'],[18,'6 pm']].forEach(([h,s])=>{const x=X(d.t0+h*H);g+=`<line x1="${x}" x2="${x}" y1="${TB}" y2="${Ht-20}" stroke="#fff" opacity=".5"/>`+tx(x,Ht-6,s,'class="t" text-anchor="middle"')});
 [['Wind','wind',spd,20,Math.round],['Swell','sea',len,2.5,v=>v.toFixed(1)]].forEach(([n,k,u,top,lab],i)=>{const b=TB+(i+1)*row,mx=Math.max(top,...d.hr.map(h=>h[k]||0)),cw=(W-G)/24;
  g+=tx(12,b-18,n,'class="t"')+tx(12,b-3,k==='wind'?(UNIT.kph?'kph':'knots'):(UNIT.ft?'feet':'metres'),'class="t"');
  if(!d.hr.some(h=>h[k]!=null))g+=tx(G,b-6,'No forecast yet','class="t"');
  d.hr.forEach((h,j)=>{if(h[k]==null)return;const z=h[k]/mx*(row-22);g+=`<rect x="${X(h.t)+.5}" y="${b-z}" width="${cw-1}" height="${z}" fill="#fff" opacity=".45"/>`;if(j%6===3)g+=tx(X(h.t)+cw/2,b-z-4,lab(u(h[k])),'class="t" text-anchor="middle"')})});
 if(today){const x=X(N),r=x>W-60;g+=`<path d="M${x} ${S0}V${Y(tideAt(N).h)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 4"/>`+tx(x+(r?-5:5),S0+10,'Now',r?'text-anchor="end"':'')}
 g+='<g id="cur"></g>';
 el.innerHTML=g;geo={d,W,G,S0,Ht};
 el.setAttribute('aria-label','Time of day. '+list.filter(a=>!d.a[a].none).map(a=>`${NAME[a]} ${num(d.a[a])} out of 10, ${span(d.a[a].x,d.a[a].y)}`).join('. '));
 if(cur!=null&&(cur<d.t0||cur>=end))cur=null;readout()}
function readout(){
 const{d,W,G,Ht}=geo;if(cur==null){$('read').textContent='Slide along the chart to see any time.';$('cur').innerHTML='';$('scene').setAttribute('aria-valuetext','No time chosen');return}
 const q=tideAt(cur),h=d.hr[Math.max(0,Math.min(23,Math.round((cur-d.t0)/H)))],x=G+(cur-d.t0)/D*(W-G);
 const s=`Tide ${m1(q.h)} ${q.up?'rising':'falling'}`+(h.wind!=null?`, wind ${kn(h.wind)} ${dn(h.wdir)}`:'')+(h.sea!=null?`, swell ${m1(h.sea)}`:'');
 $('read').innerHTML=`<b>${tm(cur)}</b> ${s}`;$('cur').innerHTML=`<path d="M${x} 4V${Ht-20}" stroke="#fff" stroke-width="5"/><path d="M${x} 4V${Ht-20}" stroke="var(--red)" stroke-width="2"/>`;
 $('scene').setAttribute('aria-valuetext',tm(cur)+'. '+s);$('scene').setAttribute('aria-valuenow',Math.round((cur-d.t0)/6e4))}
const seek=t=>{cur=Math.max(geo.d.t0,Math.min(geo.d.t0+D-6e4,Math.round(t/3e5)*3e5));readout()};
const seekX=e=>{const r=$('scene').getBoundingClientRect();seek(geo.d.t0+(e.clientX-r.left-geo.G)/(geo.W-geo.G)*D)};
// A swipe that turns into a page scroll must not leave the line behind, so put back what was there.
let was=null;$('scene').onpointercancel=()=>{cur=was;if(geo)readout()};
$('scene').onpointerdown=e=>{was=cur;if(geo&&e.clientX-$('scene').getBoundingClientRect().left>=geo.G){try{$('scene').setPointerCapture(e.pointerId)}catch{}seekX(e)}};
$('scene').onpointermove=e=>{if(geo&&(e.buttons||e.pointerType==='mouse')&&e.clientX-$('scene').getBoundingClientRect().left>=geo.G)seekX(e)};
$('scene').onkeydown=e=>{const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(k){e.preventDefault();seek((cur??geo.d.t0+12*H)+k*H/2)}};
$('pick').onchange=e=>{only=e.target.value||null;if(DAYS[sel])scene(DAYS[sel])};
function bars(id,F,f,g,top,step,lab){const el=$(id),W=el.clientWidth,H0=176,b=H0-24,n=F.length;if(!n||!W)return;top=Math.max(top,...F.map(x=>(g?g(x):f(x))?.[1]||0));const Y=v=>b-v/top*(b-18),cw=(W-22)/n,bw=Math.min(20,cw*.55);el.setAttribute('viewBox',`0 0 ${W} ${H0}`);let s='';
 for(let v=0;v<=top;v+=step)s+=`<line x1="22" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v)+4}">${v}</text>`;
 F.forEach((x,i)=>{const r=f(x),q=g&&g(x),cx=22+cw*(i+.5);if(!r)return;if(q)s+=`<path d="M${cx} ${Y(q[1])}V${Y(r[1])}M${cx-5} ${Y(q[1])}h10" stroke="var(--soft)" stroke-width="2"/>`;
  s+=`<rect x="${cx-bw/2}" width="${bw}" y="${Y(r[1])}" height="${b-Y(r[1])}" fill="var(--fish)"/><text class="v" text-anchor="middle" x="${cx}" y="${Y((q||r)[1])-5}">${lab((q||r)[1])}</text><text text-anchor="middle" x="${cx}" y="${H0-6}">${fmt(x.t0,{day:'numeric'})}</text>`});el.innerHTML=s}
$('days').onclick=e=>{const b=e.target.closest('button');if(b){const s=$('days').scrollLeft;sel=+b.id.slice(1);draw();$('days').scrollLeft=s;$('d'+sel).focus({preventScroll:true})}};
$('mirror').onclick=e=>{const b=e.target.closest('button');if(b){sel=+b.dataset.i;draw();$('d'+sel).focus({preventScroll:true});scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
const Q='?latitude=-40.40&longitude=176.65&timezone=Pacific%2FAuckland&forecast_days=10&past_days=3';
let busy=false;
async function load(){if(busy)return;busy=true;
 try{const get=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}},sea='https://marine-api.open-meteo.com/v1/marine'+Q;
  const weather=async()=>{try{return[readOpenMeteo(await get('https://api.open-meteo.com/v1/forecast'+Q+'&wind_speed_unit=kn&models=gfs_seamless,ecmwf_ifs025&hourly=temperature_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,relative_humidity_2m')),'om']}catch{return[readMet(await get('https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=-40.40&lon=176.64')),'met']}};
  const[w,m,s]=await Promise.all([weather(),get(sea+'&models=ncep_gfswave025,ecmwf_wam025&hourly=wave_height,swell_wave_height,swell_wave_period,swell_wave_direction'),get(sea+'&hourly=sea_surface_temperature').catch(()=>null)]);
  fc=combine(w[0],w[1],m,s,now());isLive=true;try{localStorage.setItem('whangaehu-2',JSON.stringify(fc))}catch{}
 }catch{isLive=false}
 busy=false;build();draw()}
const showUnits=()=>document.querySelectorAll('#units button').forEach(b=>b.setAttribute('aria-pressed',UNIT[b.dataset.k]===(b.dataset.v==='1')));
try{const u=JSON.parse(localStorage.getItem('whangaehu-units'));if(u){UNIT.ft=!!u.ft;UNIT.kph=!!u.kph}}catch{}
$('units').onclick=e=>{const b=e.target.closest('button');if(!b)return;UNIT[b.dataset.k]=b.dataset.v==='1';try{localStorage.setItem('whangaehu-units',JSON.stringify(UNIT))}catch{}showUnits();build();draw()};
showUnits();build();draw();load();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){build();draw();if(!isLive||now()-fc.at>H)load()}});
setInterval(()=>{if(isLive&&now()-fc.at>2*H)load();else{build();draw()}},6e5);
let rw=0;const ro=new ResizeObserver(()=>{const w=$('scene').clientWidth;if(w!==rw){rw=w;draw()}});ro.observe(document.body);
