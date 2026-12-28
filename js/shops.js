{
const $=i=>document.getElementById('shops-'+i);
const shops=window.SHOPS;
$('grid').innerHTML=shops.map(({address:a,metro:m,phone:t,map:y})=>`<li class="card">
<div class="top"><span class="pin"><svg viewBox="0 0 24 24"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg></span>
<div class="txt"><h3>${a}</h3><p class="metro">м. ${m}</p></div></div>
<div class="line"></div>
<div class="info"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path class="hh" d="M12 12L8 10"/><path class="mh" d="M12 12V6"/></svg>10:00–20:00</span>
<a class="tel" href="tel:${t.replace(/ /g,'')}"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg><u>${t}</u></a>
<a class="map" href="${y}" target="_blank" rel="noopener" aria-label="${a}: открыть в Яндекс Картах"><svg viewBox="0 0 24 24"><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></svg><u><span class="long">Открыть в Яндекс Картах</span><span class="short">Карты</span></u></a></div></li>`).join('');
// вылет: каждая карточка летит из глубины прямо на своё место и плавно тормозит,
// а иконки по инерции покачиваются и затихают
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let run=[];
const FLY=850,STEP=65,BRAKE=260;
const sway=(deg,turns)=>Array.from({length:41},(_,k)=>{const t=k/40;
  return{transform:`rotate(${(deg*Math.exp(-4.2*t)*(1-t)*Math.sin(t*turns*2*Math.PI)).toFixed(2)}deg)`}});
const spin=from=>Array.from({length:41},(_,k)=>{const t=k/40;
  return{transform:`rotate(${(from*Math.exp(-5.5*t)*(1-t)*Math.cos(t*2.6*Math.PI)).toFixed(2)}deg)`}});
const play=()=>{
  run.forEach(a=>a.cancel());run=[];
  if(calm.matches)return;
  const g=$('grid'),st=$('stage'),w=st.clientWidth;
  const cx=w/2,cy=Math.min(st.offsetHeight,innerHeight*.8)/2;
  st.style.perspective='1300px';st.style.perspectiveOrigin=`${cx}px ${cy}px`;
  g.classList.add('fly');
  const flights=[...g.children].map((c,i)=>{
    const hx=cx-c.offsetLeft-c.offsetWidth/2,hy=cy-c.offsetTop-c.offsetHeight/2,side=hx>0?1:-1,wait=i*STEP;
    const add=(q,frames,duration,delay)=>run.push(c.querySelector(q).animate(frames,{duration,delay:wait+delay,fill:'backwards'}));
    const f=c.animate([
      {opacity:0,transform:`translate3d(${hx*.35}px,${hy*.35+90}px,-2600px) rotateX(28deg) rotateY(${side*16}deg)`},
      {opacity:1,offset:.22},
      {opacity:1,transform:'translate3d(0,0,0) rotateX(0deg) rotateY(0deg)'}
    ],{duration:FLY,delay:wait,easing:'cubic-bezier(.16,.84,.3,1)',fill:'backwards'});
    run.push(f);
    add('.pin svg',sway(side*26,2.5),1500,BRAKE);
    add('.tel svg',sway(side*-30,3),1400,BRAKE+60);
    add('.map svg',sway(side*18,2.5),1300,BRAKE+110);
    add('.hh',spin(-70),1500,0);
    add('.mh',spin(-200),1600,0);
    return f;
  });
  const mine=run;
  Promise.all(flights.map(a=>a.finished)).then(()=>{if(run===mine)g.classList.remove('fly')}).catch(()=>{});
};
// запуск при прокрутке: блок вошёл в экран -> вылет; ушёл вниз за край -> ждём снова
let shown=calm.matches;
const wait=()=>{shown=false;run.forEach(a=>a.cancel());run=[];$('grid').classList.remove('fly');$('grid').classList.add('wait')};
const show=()=>{shown=true;$('grid').classList.remove('wait');play()};
const check=()=>{
  if(calm.matches)return;
  const top=$('stage').getBoundingClientRect().top;
  if(!shown&&top<innerHeight*.6)show();
  else if(shown&&top>=innerHeight)wait();
};
addEventListener('scroll',check,{passive:true});addEventListener('resize',check);
if(!shown)wait();check();
}
