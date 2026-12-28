{
/* Порядок, названия и цены – из таблицы «Джинсы 78 – ценники карусели».
   from – точка на вещи, to – где висит ценник (координаты картинки 1086×1448). */
const LOOKS=[
 {img:1, who:'Девушка в бежевой рубашке', tags:[
   {name:'Джинсы',price:4990,from:[625,900],to:[800,840]},
   {name:'Джинсовая рубашка',price:4290,from:[385,350],to:[262,300]}]},
 {img:10,who:'Парень в коричневом поло', tags:[
   {name:'Джинсы',price:6590,from:[625,930],to:[800,990]},
   {name:'Поло с длинным рукавом',price:3890,from:[385,400],to:[262,330]}]},
 {img:4, who:'Женщина с татуировкой', tags:[
   {name:'Джинсы',price:4690,from:[660,900],to:[810,840]},
   {name:'Футболка',price:2290,from:[395,365],to:[268,310]}]},
 {img:2, who:'Кудрявая девушка в хаки', tags:[
   {name:'Джинсы',price:4290,from:[480,900],to:[310,960]}]},
 {img:7, who:'Мужчина в синем дениме', tags:[
   {name:'Джинсы',price:4490,from:[400,880],to:[290,940]},
   {name:'Джинсовая куртка',price:5690,from:[670,400],to:[815,320]}]},
 {img:9, who:'Женщина в розовой футболке', tags:[
   {name:'Юбка',price:3990,from:[650,860],to:[810,920]},
   {name:'Футболка',price:1990,from:[385,350],to:[268,290]}]},
 {img:3, who:'Рыжая девушка', tags:[
   {name:'Джинсы',price:5290,from:[455,880],to:[300,940]},
   {name:'Джинсовая куртка',price:4890,from:[705,410],to:[825,320]}]},
 {img:5, who:'Кудрявый парень', tags:[
   {name:'Джинсы',price:4990,from:[655,930],to:[810,990]},
   {name:'Футболка',price:3390,from:[400,390],to:[275,320]}]},
 {img:6, who:'Девушка в голубой куртке и мини', tags:[
   {name:'Джинсовая рубашка',price:4490,from:[715,480],to:[822,380]},
   {name:'Юбка',price:3590,from:[470,800],to:[310,980]}]},
 {img:8, who:'Девушка в бордовой куртке', tags:[
   {name:'Джинсовая куртка',price:4290,from:[360,480],to:[272,380]},
   {name:'Шорты',price:3290,from:[655,690],to:[800,790]}]}
];
const W=1086,H=1448,N=LOOKS.length,$=s=>document.querySelector('#catalog '+s);
const rub=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽';
const stage=$('.stage'),box=$('#looks'),dots=$('#dots');

box.innerHTML=LOOKS.map((l,i)=>{
  let lines='',tags='';
  l.tags.forEach((t,k)=>{
    const [a,b]=t.from,[x,y]=t.to,s=x>a?1:-1,m=(a+x)/2,d=`--t:${.12+k*.18}s;`;
    lines+=`<path style="${d}" pathLength="1" d="M${a} ${b}C${m} ${b} ${m} ${y} ${x+s*8} ${y}"/>`;
    tags+=`<div class="tag ${s<0?'l':''}" style="${d}--x:${x/W*100}%;--y:${y/H*100}%;--dx:${(a-x)/W*100};--dy:${(b-y)/H*100};--gap:calc(var(--fig)*${Math.abs(x-W/2)/W})"><span>${t.name.replace(/ (с|и|в) /g,' $1\u00a0')}</span><b>${rub(t.price)}</b></div>`;
  });
  return `<article class="look" data-i="${i}" aria-label="${l.who}"><img loading="lazy" src="img/${l.img}.webp" srcset="img/${l.img}@sm.webp 720w,img/${l.img}.webp 1086w" sizes="(max-width:600px) 80vw,62vh" fetchpriority="${[0,1,N-1].includes(i)?'high':'low'}" alt="${l.who}" draggable="false"><img loading="lazy" class="shade" src="img/s${l.img}.webp" alt="" draggable="false"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${lines}</svg>${tags}</article>`;
}).join('');
dots.innerHTML=LOOKS.map((l,i)=>`<button data-i="${i}" aria-label="${l.who}"></button>`).join('');

const els=[...box.children],btns=[...dots.children],still=matchMedia('(prefers-reduced-motion:reduce)');
const mod=n=>((n%N)+N)%N, near=d=>{d=mod(d);return d>N/2?d-N:d};
let seen=false,visible=false,p=0,to=0,raf=0,drag=null,last=0;
const shell=()=>Math.min(innerWidth,parseFloat(getComputedStyle(document.getElementById('catalog')).getPropertyValue('--shell')));
const gap=()=>Math.max(shell()*(innerWidth<innerHeight?.68:.35),els[0].offsetWidth*.8);

/* если цена шире места у края (крупный системный шрифт), плашка сдвигается к модели, а не режется */
function fit(){
  document.querySelectorAll('#catalog .tag').forEach(t=>{
    const l=t.classList.contains('l'),L=t.offsetParent;
    t.style.margin='0';
    const room=innerWidth/2-Math.abs(parseFloat(t.style.getPropertyValue('--x'))/100-.5)*L.offsetWidth-4;
    const n=Math.max(0,Math.ceil(t.offsetWidth-room));
    if(n)t.style[l?'marginRight':'marginLeft']=-n+'px';
  });
}
function draw(){
  const g=gap(),lift=els[0].offsetHeight*.055;
  box.style.setProperty('--sw',1.5*W/els[0].offsetWidth); /* линия 1.5 px: border-width/active */
  els.forEach((e,i)=>{
    const d=near(i-p),a=Math.min(Math.abs(d),1);
    e.style.visibility=Math.abs(d)>2.7?'hidden':'visible';
    e.style.transform=`translate(${d*g}px,${-a*lift}px) scale(${1-.3*a})`;
    e.firstChild.style.filter=a>.01?`brightness(${1-.38*a})`:'';
    e.style.zIndex=20-Math.round(Math.abs(d)*4);
    const on=seen&&Math.abs(d)<.3&&mod(Math.round(to))===i;
    e.classList.toggle('on',on); e.setAttribute('aria-hidden',!on);
  });
  btns.forEach((b,i)=>b.setAttribute('aria-current',i===mod(Math.round(to))));
}
function tick(t){
  const dt=Math.min(t-last,40);last=t;
  p+=(to-p)*(1-Math.exp(-dt/130));
  if(Math.abs(to-p)<.0006||still.matches){p=to;raf=0}else raf=requestAnimationFrame(tick);
  draw();
}
function go(n){to=n;if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
const jump=i=>go(Math.round(to)+near(i-Math.round(to)));

$('#prev').onclick=()=>go(Math.round(to)-1);
$('#next').onclick=()=>go(Math.round(to)+1);
dots.onclick=e=>{const b=e.target.closest('button');if(b)jump(+b.dataset.i)};
addEventListener('keydown',e=>{if(!visible||e.target.closest('input'))return;if(e.key==='ArrowLeft')go(Math.round(to)-1);if(e.key==='ArrowRight')go(Math.round(to)+1)});

stage.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('nav'))return;
  drag={x:e.clientX,p,v:0,lx:e.clientX,lt:e.timeStamp,look:e.target.closest('.look'),moved:false};
});
addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(dx)<6)return;
  if(!drag.moved){drag.moved=true;stage.classList.add('drag');stage.setPointerCapture?.(e.pointerId);cancelAnimationFrame(raf);raf=0}
  const dt=e.timeStamp-drag.lt;if(dt>0){drag.v=(e.clientX-drag.lx)/dt;drag.lx=e.clientX;drag.lt=e.timeStamp}
  p=to=drag.p-dx/gap();draw();
});
const drop=e=>{
  if(!drag)return;const g=drag;drag=null;stage.classList.remove('drag');
  if(g.moved){const start=Math.round(g.p);let n=Math.round(p);if(n===start&&Math.abs(g.v)>.3)n-=Math.sign(g.v);go(n)}
  else if(e.type==='pointerup'&&g.look&&!g.look.classList.contains('on'))jump(+g.look.dataset.i);
};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);

let lock=0;
stage.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
  e.preventDefault();
  if(e.timeStamp<lock||Math.abs(e.deltaX)<8)return;
  lock=e.timeStamp+650;go(Math.round(to)+Math.sign(e.deltaX));
},{passive:false});
addEventListener('resize',()=>{fit();draw()});
document.fonts?.ready.then(fit);
fit();

draw();
/* ценники выезжают, когда карусель появилась на экране */
const io=new IntersectionObserver(es=>{visible=es.at(-1).isIntersecting;if(visible&&!seen){seen=true;draw()}},{threshold:.45});
io.observe($('.scene'));
}
