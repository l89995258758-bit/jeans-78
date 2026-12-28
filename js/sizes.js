{
/* размер, талия см */
const DATA=[
[25,63.5],[26,66.0],[27,68.6],
[28,71.1],[29,73.7],[30,76.2],
[31,78.7],[32,81.3],[33,83.8],
[34,86.4],[35,88.9],[36,91.4],
[37,94.0],[38,96.5],[39,99.1],
[40,101.6],[41,104.1],[42,106.7],
[43,109.2],[44,111.8],[45,114.3],
[46,116.8],[47,119.4],[48,121.9],
[49,124.5],[50,127.0]];

const RANGE={w:[25,42],m:[28,50]};               // какие размеры есть в женских и мужских
const $=id=>document.getElementById(id);
let shown='';
function table(g,list){
  if(g===shown) return; shown=g;
  $('cap').textContent=g==='w'?'Женские размеры':'Мужские размеры';
  $('rows').innerHTML=list.map(r=>`<tr id="s${r[0]}"><th scope="row">${r[0]}</th><td>${r[1].toFixed(1).replace('.',',')}</td></tr>`).join('');
}

function pick(done){
  const g=$('g-m').checked?'m':'w', [a,b]=RANGE[g], list=DATA.filter(d=>d[0]>=a&&d[0]<=b);
  table(g,list);
  document.querySelector('.hit')?.classList.remove('hit');
  const raw=$('waist').value.trim(), v=parseFloat(raw.replace(',','.')), ask=' Проверьте замер или спросите консультанта в магазине.';
  let r=null, msg='';
  if(!raw||(v<20&&v>0&&!done)) ;                       // пусто или ещё вводят
  else if(!(v>0)) msg='Введите число в сантиметрах.';
  else if(v<list[0][1]-3.5) msg=`Обхват талии меньше, чем у ${a} размера.`+ask;
  else if(v>list.at(-1)[1]+1.5) msg=`Обхват талии больше, чем у ${b} размера.`+ask;
  else r=list.reduce((p,d)=>Math.abs(d[1]-v)<=Math.abs(p[1]-v)+.01?d:p);  // ближайший размер, при равенстве больший
  if(r) $('s'+r[0]).classList.add('hit');
  $('w').textContent=r?r[0]:`${a}–${b}`; $('msg').textContent=msg;
}
$('form').addEventListener('input',()=>pick(false));
$('form').addEventListener('change',()=>pick(true));
$('form').addEventListener('submit',e=>{e.preventDefault();pick(true);document.activeElement.blur()});
pick(false);
}
