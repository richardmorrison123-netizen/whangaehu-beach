const $=i=>document.getElementById(i),A=['surf','fish','swim','dive','camp'],NAME={surf:'Surf',fish:'Fish',swim:'Swim',dive:'Dive',camp:'Camp'},VERB={surf:'Go surfing',fish:'Fish from shore',swim:'Go for a swim',dive:'Go diving'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const WORD=(a,s)=>(a==='surf'?['Flat','Poor','Small','Fun','Good','Excellent']:['No','Poor','Fair','OK','Good','Excellent'])[s];
const EX=tides($('tides').textContent),S0=JSON.parse($('snap').textContent),now=()=>nz(Date.now());
const SNAP={at:S0.at,src:S0.src,gustEst:S0.gustEst,rows:S0.rows.temp.map((_,i)=>{const r={t:S0.t0+i*H};KEYS.forEach(k=>r[k]=S0.rows[k][i]);return r})};
let fc=SNAP,isLive=false,sel=0,DAYS=[];
try{const c=JSON.parse(localStorage.getItem('whangaehu-2'));if(c&&c.at>SNAP.at&&Array.isArray(c.rows))fc=c}catch{}
const T0=()=>Math.floor(now()/D)*D;
function build(){const w=world(fc,EX),N=now(),t0=T0();DAYS=[];for(let i=0;i<10;i++){const d=w.day(t0+i*D,N);if(d.w.fish.length&&(i<7||A.some(a=>d.a[a].s!=null)))DAYS.push(d)}sel=Math.min(sel,Math.max(0,DAYS.length-1))}
const nameOf=d=>{const n=Math.round((d.t0-T0())/D);return n===0?'Today':n===1?'Tomorrow':fmt(d.t0,{weekday:'long'})};
// Surfing and fishing lead whenever one of them is at least Fair at a sensible hour; a tie goes to surfing.
const lead=(d,x)=>(x.a==='surf'||(x.a==='fish'&&(x.x+x.y)/2>d.sr-2*H))&&x.s>=2;
const ranked=d=>['surf','fish','swim','dive'].map(a=>({a,...d.a[a]})).filter(x=>x.s!=null&&!x.over&&!x.stop).sort((x,y)=>lead(d,y)-lead(d,x)||y.s-x.s);
const known=d=>A.some(a=>d.a[a].s!=null);
function draw(){
 const d=DAYS[sel];if(!d){$('head').textContent='No tides stored for today';$('main').hidden=true;return}
 const o=ranked(d),b=o[0],nm=nameOf(d),age=(now()-fc.at)/D,near=Math.round((d.t0-T0())/D)<2;
 $('src').textContent=isLive?'Live, updated '+tm(fc.at):'Not live: forecast from '+(age<1&&Math.floor(fc.at/D)*D===T0()?'':fmt(fc.at,{day:'numeric',month:'short'})+', ')+tm(fc.at);
 $('when').textContent=nm+', '+fmt(d.t0,near?{weekday:'short',day:'numeric',month:'short'}:{day:'numeric',month:'short'});
 if(!known(d)){$('head').textContent='Too early to call';$('why').textContent='The tides are known, but there is no usable wind and sea forecast for this day yet.'}
 else if(!b||b.s<2){const over=!b&&['surf','fish','swim','dive'].every(a=>d.a[a].over||d.a[a].none);$('head').textContent=over?'That’s it for today':'A day for the bach';$('why').textContent=over?'Today’s windows have passed. Pick tomorrow below to plan ahead.':b?`Nothing scores well. The best of it is to ${VERB[b.a].toLowerCase()}, ${span(b.x,b.y)}.`:'The forecast rules out the water. '+(d.a.fish.stop||d.a.surf.stop||'')+'.'}
 else{const n=o[1];$('head').textContent=`${VERB[b.a]}, ${span(b.x,b.y)}`;$('why').textContent=b.why+'.'+(n&&n.s>=2?` Next best: ${NAME[n.a].toLowerCase()}${n.a==='fish'?' from shore':''}, ${span(n.x,n.y)}.`:'')}
 $('days').innerHTML=DAYS.map((x,i)=>{const p=ranked(x)[0],q=!known(x)?'Tides only':!p||p.s<2?'Bach':NAME[p.a];return`<button id="d${i}" aria-pressed="${i===sel}">${i===0?'Today':fmt(x.t0,{weekday:'short'})}<b>${fmt(x.t0,{day:'numeric'})}</b>${q}</button>`}).join('');
 $('sh').textContent=near?nm+'’s scores':nm+' scores';
 $('acts').innerHTML=A.map(a=>{const x=d.a[a],no=x.s==null||x.stop,why=x.none?'No daylight window at the right tide':x.s==null?'No score: a needed forecast is missing':x.stop?x.stop+(x.why.startsWith(x.stop.split(' offshore')[0])?x.why.slice(x.stop.split(' offshore')[0].length):'. '+x.why):x.why;
  return`<div class="a"><h3>${NAME[a]}</h3><div class="p" role="img" aria-label="${no?'No score':x.s+' out of 5'}">${[0,1,2,3,4].map(i=>`<i class="${!no&&i<x.s?a==='surf'?'s':'f':''}"></i>`).join('')}</div><span class="n${x.stop?' r':''}">${x.stop?'Not today':x.s==null?'No score':WORD(a,x.s)}</span><p>${x.none||x.stop?'':`<b>${a==='camp'?'Through the night':span(x.x,x.y)}</b>${x.over?' (passed)':''}. `}${esc(why)}.${a==='dive'?' Visibility not known: check at the beach.':''}</p></div>`}).join('');
 $('boat').innerHTML='<h3>Boat launch window</h3>'+(d.boat.map(w=>`<p><b>${span(w.x,w.y)}</b> (${+w.hrs.toFixed(1)} h)</p>`+(w.c?`<dl>${[['Wind',kn(w.c.wind),'from the '+dn(w.c.wdir)],['Gusts',kn(w.c.gust),w.c.est?'estimate':''],['Sea',m1(w.c.sea),'13 km offshore']].map(x=>`<div><dt>${x[0]}</dt><dd><span class="n">${x[1]}</span><small>${x[2]}</small></dd></div>`).join('')}</dl>${w.c.code>=95?'<p class="r"><b>Thunder forecast</b></p>':''}`:'<p>No sea or wind forecast yet.</p>')).join('')||'<p>No low tide window between 8 am and 6 pm.</p>')+'<p class="k">Highest figures forecast in the window. The launch call is yours at the beach.</p>';
 const v=d.v,R=(p,u,f=Math.round)=>p?(f(p[0])===f(p[1])?f(p[0]):f(p[0])+' to '+f(p[1]))+u:'No forecast',ex=EX.filter(e=>e.t>=d.t0&&e.t<d.t0+D),c=v.noon||{},est=fc.gustEst?' (estimate)':'';
 const wx=x=>x==null?'':x>=95?'Thunderstorms':x>=80?'Showers':x>=61?'Rain':x>=51?'Drizzle or light rain':x>=45?'Fog':x>=3?'Cloudy':x>=1?'Part cloud':'Fine';
 const row=(t,n,s)=>`<div><dt>${t}</dt><dd><span class="n">${n}</span><small>${s}</small></dd></div>`,tide=k=>row(k?'High tide':'Low tide',ex.filter(e=>e.k===k).map(e=>tm(e.t)).join('<br>'),ex.filter(e=>e.k===k).map(e=>m1(e.h)).join(' and '));
 $('ch').textContent=near?nm+'’s conditions':nm+' conditions';
 $('cond').innerHTML=row('Sea, 13 km offshore',R(v.sea,' m',x=>x.toFixed(1)),v.sea?'swell '+(c.swell!=null?`${m1(c.swell)} at ${Math.round(c.per)} s from the ${dn(c.sdir)}`:'unknown'):'')
 +row('Wind',R(v.wind,' kn'),v.gust?`${dn(c.wdir)} at 1 pm, gusts to ${kn(v.gust[1])}${est}`:'')
 +tide(1)+tide(0)
 +row('Weather',v.temp?R(v.temp,'°'):'No forecast',v.temp?wx(v.code)+(v.rain!=null?', '+(v.rain<.2?'dry':v.rain.toFixed(1)+' mm'):''):'')
 +row('UV index',v.uv==null?'No forecast':Math.round(v.uv),v.uv==null?'':v.uv>=3?'cover up, sunscreen on':'low')
 +row('Water',v.sst==null?'No forecast':Math.round(v.sst)+'°','at the surface')
 +row('Sun',tm(d.sr),'sets '+tm(d.ss))+row('Moon',d.moon.name,Math.round((1-Math.cos(2*Math.PI*d.moon.p))*50)+'% lit');
 const F=DAYS.filter(known),bar=(x,a)=>{const q=x.a[a];return q.stop?'<span class="r">Not today</span>':q.s==null?'<span>No score</span>':`<i class="${a==='surf'?'s':'f'}" style="width:${q.s*20}%"></i>`};
 $('mirror').innerHTML='<strong>Fish</strong><span></span><strong>Surf</strong>'+F.map(x=>`<div class="l">${bar(x,'fish')}</div><button data-i="${DAYS.indexOf(x)}">${fmt(x.t0,{weekday:'short'})} ${fmt(x.t0,{day:'numeric'})}</button><div>${bar(x,'surf')}</div>`).join('')+'<em>Score out of 5. Tap a day to see why.</em>';
 $('prov').textContent=(isLive?'Live now. ':'This copy could not reach live data, so it is showing a saved forecast. ')+'Waves are the GFS and ECMWF models from Open-Meteo. '+(fc.src==='met'?'Weather is from MET Norway, which gives no gusts here, so gusts are the average wind plus 50%. It also gives no past rain, so the heavy rain stop is only partly checked.':'Weather is from Open-Meteo.');
 scene(d);bars('cs',F,x=>x.v.sea,null,3.2,1,x=>x.toFixed(1));bars('cw',F,x=>x.v.wind,x=>x.v.gust,30,10,Math.round)}
function scene(d){
 const el=$('scene'),W=el.clientWidth,Ht=330,X=t=>(t-d.t0)/D*W,Y=h=>300-(h/1.9)*78;el.setAttribute('viewBox',`0 0 ${W} ${Ht}`);
 const near=EX.filter(e=>e.t>d.t0-D&&e.t<d.t0+2*D),h=t=>{for(let i=1;i<near.length;i++)if(near[i].t>=t&&near[i-1].t<=t){const a=near[i-1],b=near[i];return a.h+(b.h-a.h)*(1-Math.cos(Math.PI*(t-a.t)/(b.t-a.t)))/2}return .9};
 let p='';for(let i=0;i<=96;i++)p+=(i?'L':'M')+X(d.t0+i*D/96).toFixed(1)+' '+Y(h(d.t0+i*D/96)).toFixed(1);
 const N=now(),today=N>=d.t0&&N<d.t0+D,st=today?Math.max(d.sr,Math.min(d.ss,N)):(d.sr+d.ss)/2,f=(st-d.sr)/(d.ss-d.sr),sx=X(st),sy=205-Math.sin(f*Math.PI)*62;
 let g=`<rect width="${W}" height="${Ht}" fill="var(--sky)"/><rect width="${X(d.sr)}" height="${Ht}" fill="var(--night)"/><rect x="${X(d.ss)}" width="${W-X(d.ss)}" height="${Ht}" fill="var(--night)"/>
 <circle cx="${sx}" cy="${sy}" r="24" fill="var(--sun)"/>
 <path d="M0 176C${W*.08} 160 ${W*.13} 166 ${W*.2} 184S${W*.4} 230 ${W*.5} 330H0ZM${W} 192C${W*.94} 184 ${W*.88} 198 ${W*.8} 212S${W*.62} 240 ${W*.52} 330H${W}Z" fill="var(--hill)"/>`;
 if(today)g+=`<line x1="${X(N)}" x2="${X(N)}" y1="102" y2="${Ht}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 4"/>`;
 [['Surf',d.w.surf,d.a.surf,'var(--red)'],['Fish',d.w.fish,d.a.fish,'var(--fish)'],['Launch',d.boat.map(w=>[w.x,w.y]),null,'var(--ink)']].forEach(([n,w,b,c],i)=>{const y=8+i*31,off=b&&b.stop;
  g+=w.map(([a,z])=>{const x=Math.max(0,X(a)),x2=Math.min(W,X(z));return x2>x?`<rect x="${x}" y="${y}" width="${x2-x}" height="22" rx="4" fill="${c}" opacity="${(!b||(b.x===a&&!b.over))&&!off?1:.35}"/>`:''}).join('');
  const m=b&&b.x?[b.x,b.y]:w[0];if(m){const x=X(m[0]),x2=X(m[1]),r=x>W-x2,full=`${n} ${off?'not today':span(...m)}`,txt=full.length*7+8>(r?x:W-x2)?full.replace(/ [ap]m/g,''):full;g+=`<text x="${r?x-6:x2+6}" y="${y+16}" text-anchor="${r?'end':'start'}" style="paint-order:stroke;stroke:var(--sky);stroke-width:4px">${txt}</text>`}});
 g+=`<path d="${p}L${W} ${Ht}L0 ${Ht}Z" fill="var(--sea)"/><path d="${p}" fill="none" stroke="#fff" stroke-width="3"/>`;
 EX.filter(e=>e.t>=d.t0&&e.t<d.t0+D).forEach(e=>{const x=Math.max(34,Math.min(W-34,X(e.t))),y=Math.min(Y(e.h),292);g+=`<text class="t" text-anchor="middle" x="${x}" y="${y+20}">${e.k?'High':'Low'}</text><text class="t" text-anchor="middle" x="${x}" y="${y+35}">${tm(e.t)}</text>`});
 if(today)g+=`<text x="${X(N)+(X(N)>W-50?-6:6)}" y="118" text-anchor="${X(N)>W-50?'end':'start'}">Now</text>`;
 el.innerHTML=g;el.setAttribute('aria-label',`Tide through the day, with surf, fishing and launch windows. ${EX.filter(e=>e.t>=d.t0&&e.t<d.t0+D).map(e=>(e.k?'High ':'Low ')+tm(e.t)).join(', ')}`)}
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
  const weather=async()=>{try{return[readOpenMeteo(await get('https://api.open-meteo.com/v1/forecast'+Q+'&wind_speed_unit=kn&models=gfs_seamless,ecmwf_ifs025&hourly=temperature_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index')),'om']}catch{return[readMet(await get('https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=-40.40&lon=176.64')),'met']}};
  const[w,m,s]=await Promise.all([weather(),get(sea+'&models=ncep_gfswave025,ecmwf_wam025&hourly=wave_height,swell_wave_height,swell_wave_period,swell_wave_direction'),get(sea+'&hourly=sea_surface_temperature').catch(()=>null)]);
  fc=combine(w[0],w[1],m,s,now());isLive=true;try{localStorage.setItem('whangaehu-2',JSON.stringify(fc))}catch{}
 }catch{isLive=false}
 busy=false;build();draw()}
build();draw();load();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){build();draw();if(!isLive||now()-fc.at>H)load()}});
setInterval(()=>{if(isLive&&now()-fc.at>2*H)load();else{build();draw()}},6e5);
let rw=0;const ro=new ResizeObserver(()=>{const w=$('scene').clientWidth;if(w!==rw){rw=w;draw()}});ro.observe(document.body);
