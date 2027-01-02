{
/* ───── Настройки ───── */
const NAME = 'ДЖИНСЫ 78';                               // большая надпись на стене за парнем
const FACE = "'Sofia Sans Extra Condensed'", WEIGHT = 200;  // шрифт и толщина названия
const BIG = window.HERO_CAPTIONS;
const LEFT = [.20, 1.08], RIGHT = [.95, 1.0];                // журнал: левая: насколько приглушён фон, яркость текста; правая: яркость, контраст
const SMOOTH = .14;                                      // плавность: меньше — мягче
const SRC = window.HERO_IMAGES;
// сценарий скролла в высотах экрана: молния, полёт к журналу. Высота .hero в hero.css = (TOTAL + 1) × 100lvh
const ZIP = 2.6, FLY = [2.7, 2.1], TOTAL = 5;
const TURN = 900, LAST = 3;                              // журнал листается стрелками: время одного листа в мс, последний разворот

const hero = document.getElementById('hero'), title = document.getElementById('name'), cloth = document.getElementById('cloth'), metal = document.getElementById('metal');
const gl = cloth.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false });
const ctx = metal.getContext('2d');
const plain = () => { document.documentElement.style.setProperty('--photo', `url(${SRC.man})`); document.getElementById('hero-root').classList.add('plain'); window.siteReady?.(); };

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `
precision highp float;
uniform vec3 zoom;
uniform vec2 res,photoOff,photoSize,wallOff,X,P,far,lam,firm,lamp;   // пары значений: x — левая половина, y — правая
uniform float dpr,S,L,q,sc,cx,oy,Yw,drop,open,glow,part;
uniform sampler2D wall,man,plate,label,detail;
float sm(float a,float b,float x){return smoothstep(a,b,x);}
float stitch(float s,float v,float p,float hl,float w){  // строчка: шаг, половина стежка, толщина
  return length(vec2(max(abs(mod(s,p)-p*.5)-hl,0.),v))-w;
}
float bands(vec2 n){                                     // косые полосы света справа, как на образце
  float x=n.x/res.x*1.283, y=n.y/res.y, c=y+.60*x+.018*sin(x*7.)+.012*sin(y*9.+x*3.);
  float b=.55*exp(-pow((c-.66)/.075,2.))+1.05*exp(-pow((c-1.02)/.105,2.))+.62*exp(-pow((c-1.41)/.070,2.))+.20*exp(-pow((c-1.66)/.06,2.));
  return b*sm(.22,1.12,x+.25*sm(1.2,1.45,c));
}
float hash(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.55);}
float slub(float a,float b){float i=floor(b),f=fract(b);f=f*f*(3.-2.*f);return mix(hash(vec2(a,i)),hash(vec2(a,i+1.)),f);}  // неровность нити по длине
const vec3 GROUND=vec3(136.,130.,127.)/255.;               // основной цвет сайта #88827F
vec2 twill(vec2 w){                                      // саржа 3/1: x — нить основы, y — светлый уток
  float n=floor(w.x),x=fract(w.x)*2.-1.,k=w.y/1.15+n,h=fract(k/4.),id=floor(k/4.);
  float round_=1.-.62*x*x, lenp=sin(3.1416*clamp((h-.20)/.80,0.,1.));
  float yarn=.55+.60*slub(n,w.y/46.)+.30*slub(floor(n/3.)+91.,w.y/120.);
  float warp=(.30+.85*pow(max(lenp,0.),.6))*round_*yarn;
  float weft=sm(.0,.05,h)*(1.-sm(.17,.24,h))*(1.-.5*x*x)*(.35+.95*hash(vec2(n,id)));
  return vec2(warp*(1.-sm(.02,.07,h)*(1.-sm(.15,.24,h))),weft);
}
float rope(float v,float c,float w,float s){             // кант: круглый жгут с косыми витками
  float t=(v-c)/w; if(abs(t)>1.)return 0.;
  return sqrt(1.-t*t)*(.62+.38*sin((s+v*1.5)/(1.25*q)))*(1.-.28*t);
}
void main(){
  vec2 p=(vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr-zoom.xy)/zoom.z;
  float side=p.x<cx?0.:1., a=abs(p.x-cx)-part;
  float Xk=mix(X.x,X.y,side),Pk=mix(P.x,P.y,side),fr=mix(far.x,far.y,side),la=mix(lam.x,lam.y,side),ur=mix(firm.x,firm.y,side);
  // обратная задача: какая точка застёгнутых джинсов сейчас в этом пикселе (u — от молнии, s — сверху вниз)
  // пояс (s<Yw) не гнётся: едет целиком вместе с пуговицей; полоса ткани у края (u<ur) не сжимается
  float py=p.y-oy,u=a,s=py,D=0.,dD=0.,Ku=1.;
  for(int i=0;i<10;i++){
    float d=max(S-max(s,Yw),0.),e=exp(-d/L),E=d-L*(1.-e),dE=1.-e,low=step(Yw,s);
    D=Xk*E; dD=-Xk*dE*low;
    float h=max(u,0.),ex=exp(-max(h-ur,0.)/la),K2=exp(-h/drop),on=step(0.,u); Ku=fr+(1.-fr)*ex;
    float f1=u+D*Ku-a, f2=s+Pk*E*K2-py;
    float A=1.-step(ur,h)*D*(1.-fr)*ex/la,B=dD*Ku,C=-on*Pk*E*K2/drop,G=1.-Pk*dE*K2*low;
    A=max(A,.2); float det=max(A*G-B*C,.12);
    u-=clamp((G*f1-B*f2)/det,-.35*res.x,.35*res.x); s-=clamp((A*f2-C*f1)/det,-.35*res.y,.35*res.y);
  }
  float cs=1./sqrt(1.+dD*dD);
  // свет: мягкое пятно лампы
  float pool=exp(-dot(p-lamp,p-lamp)/(res.y*res.y*.20))*glow;
  // дальний план: стена, на ней название, перед ней парень.
  vec2 wp=(p-wallOff-res*.5)/1.05+res*.5;
  vec3 w0=GROUND*(1.+.10*pool);
  float letters=texture2D(label,wp/res).r*step(0.,wp.y)*step(wp.y,res.y);
  vec2 mv=(p-photoOff)/photoSize; vec4 mn=texture2D(man,clamp(mv,.002,.998));
  float inside=step(.002,mv.x)*step(mv.x,.998)*step(.002,mv.y);
  // тень парня на стене и на буквах
  float shadeM=texture2D(wall,clamp(mv-vec2(.020,.034),.002,.998)).g;
  vec3 back=mix(w0,vec3(.955,.95,.94),letters)*(1.-.50*shadeM);
  // область журнала и рук в высокой чёткости, чтобы не расплывалась при приближении
  vec2 dv=(mv*vec2(1870.,1111.)-vec2(590.25,515.))/vec2(570.,390.); vec2 de=smoothstep(vec2(0.),vec2(.05),dv)*smoothstep(vec2(0.),vec2(.05),1.-dv);
  mn.rgb=mix(mn.rgb,texture2D(detail,clamp(dv,0.,1.)).rgb,de.x*de.y*step(.9,mn.a));
  vec3 front=mn.rgb*(1.04+.18*pool);
  float under=max(-u,0.)*.72;                               // насколько глубоко точка под краем ткани
  float lw=mix(20.,30.,side)*q*clamp(D/(110.*q),0.,1.)*sm(Yw-2.,Yw+10.*q,s);  // изнанка: внутренняя планка
  float e=under;
  vec3 ph=vec3(mix(back*(1.-mix(.38,.52,side)*exp(-e/(mix(34.,56.,side)*q))),front*(1.-mix(.40,.55,side)*exp(-e/(mix(20.,30.,side)*q))),mn.a*inside));
  ph*=1.-sm(.86,.985,mv.y);                                 // низ фото уходит в тень
  ph*=mix(.10,1.,open);
  float weave=.030+.016*sin((s-u)*1.9/q)+.010*sin((s+u)*2.3/q);
  ph=mix(ph,vec3(weave*(1.1-.7*under/max(lw*.72,.01))),step(under,lw*.72)*step(.5,lw));
  // ткань
  float below=sm(Yw-1.,Yw+1.,s);
  vec2 uv=vec2(side<.5?(900.-u/sc)/1800.:(900.+u/sc)/1800.,abs(s/sc+60.)/1660.);
  uv.x=side<.5?clamp(uv.x,.001,.4994):clamp(uv.x,.5006,.999);
  float tx=texture2D(plate,uv).r;
  vec2 bl=vec2(3.2/1800.,3.2/1660.);
  float soft=(texture2D(plate,uv+bl).r+texture2D(plate,uv-bl).r+texture2D(plate,uv+vec2(bl.x,-bl.y)).r+texture2D(plate,uv+vec2(-bl.x,bl.y)).r+tx)*.2;
  float body=mix(soft,.215,.50*sm(.07,.16,soft));         // меньше глянцевых пятен, из-за них ткань была похожа на кожу
  vec2 wv=vec2(side<.5?-u:u,s)/(2.7*q), dd=vec2(.25,.25)/(2.7*q*dpr*zoom.z);
  vec2 tw=(twill(wv+dd)+twill(wv-dd)+twill(wv+dd*vec2(1.,-1.))+twill(wv+dd*vec2(-1.,1.)))*.25;
  float seam=sm(.36,.56,soft);                               // швы и канты с фото оставляем как есть
  float lum=mix(body*(tw.x*1.02+.10)+tw.y*(.10+body*.62),min(mix(soft,tx,.45)*.78,.46),seam);
  // рельеф нитей ловит свет лампы
  vec2 px=vec2(1.2/1800.,1.2/1660.),rel=vec2(texture2D(plate,uv+vec2(px.x,0.)).r-texture2D(plate,uv-vec2(px.x,0.)).r,texture2D(plate,uv+vec2(0.,px.y)).r-texture2D(plate,uv-vec2(0.,px.y)).r);
  vec2 dir=(lamp-p)/res.y; float dl=length(dir)+.25;
  lum*=.80+.72*pool; lum+=clamp(-dot(rel,dir/dl),-.2,.25)*.55*pool;
  float c=D*(1.-fr)/la*exp(-max(u-ur,0.)/la)*sm(ur*.6,ur*1.5,u);
  float f=sin(u/(34.*q)+1.2*sin(s/(170.*q))+.7*sin(s/(71.*q)+side*2.))+.5*sin(u/(19.*q)-s/(210.*q));
  lum*=1.+f*min(c,.7)*.5*sm(40.*q,95.*q,u)*(.35+.65*below);
  // складки, которые собираются к бегунку
  vec2 z=vec2(u,s-S-10.*q); float rz=length(z), an=atan(z.y,z.x);
  lum*=1.+.42*sin(an*7.+rz/(120.*q))*exp(-rz/(170.*q))*sm(44.*q,80.*q,u)*below;
  float lift=clamp(D/(160.*q),0.,1.);
  lum*=1.+mix(.26,-.20,side)*lift*exp(-max(u-34.*q,0.)/(60.*q));
  // молния: тесьма, кант, строчка
  float tape=.045+.02*sin(s*2.1/q)+.014*sin(u*1.7/q);
  tape*=.4+.6*sm(23.*q,10.*q,u);
  float zl=mix(tape,lum,sm(22.5*q,24.*q,u));
  zl*=1.-.55*exp(-pow((u-38.*q)/(3.6*q),2.));
  float rp=max(rope(u,28.*q,5.2*q,s),.82*rope(u,35.5*q,3.4*q,s+3.*q));
  zl=mix(zl,.05+(.36+.26*pool)*rp,step(.001,rp));
  float s1=stitch(s,u-47.*q,17.*q,5.2*q,1.15*q);
  zl*=1.-.35*exp(-pow((u-47.*q)/(3.2*q),2.));
  zl=mix(zl,.44,1.-sm(-.5,.5,s1));
  // изогнутая двойная строчка, как на джинсах, только справа
  float R=168.*q, sj=.60*res.y+0.*q, jr=s<sj?u:length(vec2(u,s-sj)), al=s<sj?s:sj+atan(s-sj,max(u,.001))*R;
  if(side>.5){
    for(int i=0;i<2;i++){ float o=jr-R+float(i)*15.*q;
      zl*=1.-.34*exp(-pow(o/(3.4*q),2.))*step(47.*q,u);
      zl=mix(zl,.40,(1.-sm(-.5,.5,stitch(al+float(i)*7.*q,o,15.*q,4.4*q,1.*q)))*step(47.*q,u)); }
  }
  lum=mix(lum,zl,below*sm(200.*q,190.*q,u));
  // торец пояса: подгиб и строчка вдоль края
  float up=1.-below, er=rope(u,5.5*q,5.*q,s);
  lum=mix(lum,.05+.34*er,up*step(.001,er)); lum*=1.-.45*up*exp(-pow((u-13.*q)/(3.*q),2.));
  lum=mix(lum,.36,up*(1.-sm(-.5,.5,stitch(s,u-22.*q,13.*q,3.9*q,1.*q))));
  // петля для пуговицы: прорезь с глазком, обмётанная ниткой
  if(side>.5&&s<Yw){
    vec2 b=(vec2(u,s)-vec2(104.,100.)*sc)/(sc*1.18); float cap=length(vec2(max(abs(b.x-3.)-37.,0.),b.y))-2.6, eye=length(b-vec2(-36.,0.))-7.5, k=min(cap,eye);
    float ends=b.x<-36.?atan(b.y,b.x+36.)*3.6:b.x>40.?atan(b.y,b.x-40.)*3.6:b.x*.36;
    lum*=1.-.55*exp(-max(k-9.5,0.)/5.)*step(0.,k);
    float ring=1.-pow(clamp((k-4.8)/4.8,-1.,1.),2.), yarnB=(.55+.45*sin(ends*6.2832*.95))*(.75+.5*hash(floor(b*.5)));
    lum=mix(lum,.07+.50*sqrt(max(ring,0.))*yarnB,1.-sm(9.2,10.2,k));
    vec2 t=abs(b-vec2(53.,0.))-vec2(3.5,11.); float bar=max(t.x,t.y);     // закрепка
    lum=mix(lum,(.24+.30*(.5+.5*sin(b.y*2.2))),1.-sm(-.6,.6,bar));
    lum=mix(lum,.010,1.-sm(-.7,.5,k));
  }
  // тень от пояса на молнию
  lum*=1.-.55*below*exp(-max(s-Yw,0.)/(11.*q))*sm(54.*q,44.*q,u);
  lum*=1.10-.20*abs(p.x/res.x-.45)-.10*p.y/res.y;
  lum*=.90+2.0*bands(p);
  vec3 col=pow(lum,1.08)*.96*vec3(1.075,.99,.92);          // чёрный деним в тёплом свете
  float cover=sm(-.7,.7,u*cs);
  gl_FragColor=vec4(mix(ph,col,cover),1.);
}`;

const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ───── Журнал: объёмные страницы, которые гнутся, блестят и бросают тень ───── */
async function makeMagazine(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const PIN = {"bt":[[894.0,628.25],[883.58,625.34],[873.15,622.51],[862.68,619.81],[852.17,617.23],[841.66,614.72],[831.12,612.27],[820.57,609.89],[810.01,607.55],[799.45,605.23],[788.89,602.91],[778.32,600.58],[767.77,598.24],[757.22,595.85],[746.69,593.39],[736.17,590.89],[725.63,588.44],[715.07,586.11],[704.49,583.91],[693.89,581.75],[683.31,579.5],[672.77,577.09],[662.26,574.56],[651.75,572.0]],"bb":[[820.5,893.75],[811.69,890.64],[802.87,887.56],[794.03,884.54],[785.16,881.62],[776.26,878.75],[767.36,875.93],[758.43,873.17],[749.47,870.54],[740.48,867.99],[731.49,865.47],[722.48,863.0],[713.45,860.57],[704.42,858.2],[695.38,855.85],[686.32,853.54],[677.26,851.28],[668.18,849.07],[659.1,846.89],[650.0,844.75],[640.89,842.68],[631.77,840.67],[622.64,838.71],[613.5,836.75]],"ft":[[894.0,628.25],[899.69,618.78],[906.72,610.34],[915.16,603.15],[924.41,596.84],[934.06,591.12],[944.01,585.97],[954.26,581.42],[964.7,577.3],[975.25,573.43],[985.89,569.84],[996.64,566.59],[1007.46,563.56],[1018.34,560.75],[1029.29,558.24],[1040.3,555.96],[1051.32,553.78],[1062.37,551.68],[1073.42,549.64],[1084.48,547.64],[1095.55,545.66],[1106.61,543.69],[1117.68,541.72],[1128.75,539.75]],"fb":[[820.5,893.75],[828.38,886.73],[836.47,880.0],[844.98,873.83],[853.99,868.48],[863.51,864.21],[873.48,861.1],[883.74,858.86],[894.13,857.07],[904.56,855.58],[915.04,854.47],[925.56,853.7],[936.09,853.17],[946.63,853.01],[957.16,853.3],[967.69,853.9],[978.21,854.73],[988.69,855.86],[999.14,857.25],[1009.59,858.71],[1020.06,860.07],[1030.53,861.32],[1041.02,862.54],[1051.5,863.75]]}; // края обложек на фото
  const PH = 8 / 7, NU = 46, NV = 12;                    // высота листа при ширине 1, сетка изгиба
  const VS2 = `#version 300 es
  in vec3 pos,nrm; in vec2 uv,pin; uniform vec4 pinView; uniform mat3 rot; uniform vec4 view; uniform vec2 res; uniform vec3 shift; uniform float flat2;
  out vec3 vP,vN,vO; out vec2 vT;
  void main(){ vec3 o=pos+shift; vO=o; vP=rot*o; vN=rot*nrm; vT=uv; float k=5./(5.-vP.z);
    vec2 px=mix(view.xy+vP.xy*k*view.z*vec2(1.,-1.),pinView.xy+pin*pinView.z,pinView.w); gl_Position=vec4(px.x/res.x*2.-1.,1.-px.y/res.y*2.,-vP.z*.2,1.); }`;
  const FS2 = `#version 300 es
  precision highp float; in vec3 vP,vN,vO; in vec2 vT; out vec4 col;
  uniform sampler2D front,back; uniform vec3 lamp; uniform vec4 cover; uniform float mode,alpha,gloss,lock; uniform vec2 toned,leftTone,rightTone;
  void main(){
    if(mode>1.5){ vec2 d=abs(vO.xy-vec2(0.,-.03))-vec2(cover.z,.571); float r=length(max(d,0.)); col=vec4(0.,0.,0.,(.30*exp(-r*r*420.)+.15*exp(-r*r*70.))*alpha); return; }
    vec3 N=normalize(vN),V=normalize(vec3(0.,0.,5.)-vP); float face=dot(N,V); bool isF=face>0.; if(!isF)N=-N;
    vec3 L=normalize(lamp-vP),H=normalize(L+V);
    vec2 uf=vec2(vT.x,vT.y),ub=vec2(1.-vT.x,vT.y);
    vec3 a=isF?texture(front,uf).rgb:texture(back,ub).rgb, b=isF?texture(back,ub).rgb:texture(front,uf).rgb;
    if(mode>.5){ a=vec3(.62,.61,.60)*(.72+.28*step(.5,fract(vT.x*9.))); b=a; }
    float diff=max(dot(N,L),0.), dist=length(lamp.xy-vP.xy);
    float light=.68+.38*diff+.16*exp(-dist*dist*1.6);
    // акцент на правой странице: у левой приглушён фон, а текст (светлые точки) остаётся ярким
    float on=(isF?toned.x:toned.y)*(1.-lock)*(1.-step(.5,mode));
    float ink=smoothstep(.40,.64,a.g); vec3 soft=mix(a,vec3(.470,.448,.436),leftTone.x*(1.-ink))*mix(1.,leftTone.y,ink), bold=clamp((a-.5)*rightTone.y+.5,0.,1.)*rightTone.x;
    a=mix(a,isF?bold:soft,on);
    a=mix(a,a*.8+b*.2,.35*(1.-abs(face)));                       // бумага чуть просвечивает на изгибе
    float u=vT.x; light*=1.-.46*exp(-u/.045)-.14*exp(-u/.16);     // тень у корешка
    // тень от листа, который сейчас переворачивается
    float s0=min(cover.x,cover.y),s1=max(cover.x,cover.y);
    light*=1.-cover.w*smoothstep(s0-.10,s0+.05,vO.x)*(1.-smoothstep(s1-.04,s1+.22,vO.x));
    vec3 c=a*light;
    // глянец: отражение длинного софтбокса, бежит по изгибу, плюс мягкий блик лампы
    vec3 R=reflect(-V,N); float bx=R.x-(lamp.x-vP.x)*.16+.05, by=R.y-(lamp.y-vP.y)*.10;
    float box=exp(-pow(bx/.085,2.))*(.55+.45*exp(-pow(by/.35,2.))), edge=exp(-pow((bx-.21)/.022,2.))*.45;
    float spec=pow(max(dot(N,H),0.),90.)*.30, fres=.65+1.6*pow(1.-abs(face),3.);
    vec3 av=isF?textureLod(front,vec2(.5),9.).rgb:textureLod(back,vec2(.5),9.).rgb;   // тёмные страницы почти матовые
    c+=(box*.13+edge*.10+spec*.5)*fres*gloss*mix(.22,1.,smoothstep(.13,.32,av.g))*vec3(1.,.99,.97);
    c=mix(c,a*1.04,lock);
    col=vec4(c*alpha,alpha);
  }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS2)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS2)); gl.linkProgram(pr); gl.useProgram(pr);
  const loc = {}, u = n => loc[n] ??= gl.getUniformLocation(pr, n);
  gl.uniform1i(u('front'), 0); gl.uniform1i(u('back'), 1);
  const small = Math.min(innerWidth, innerHeight) < 600, aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const page = async k => { let i = await load(SRC[k]);
    if (small) { const c = document.createElement('canvas'); c.width = 980; c.height = 1120; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 980, 1120); if (BIG[k]) { const [src, ...box] = BIG[k]; x.drawImage(await load(src), ...box.map(v => v * .7)); } i = c; }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
  const tx = {}; await Promise.all(['cf', 'l1', 'r1', 'l2', 'r2', 'l3', 'r3', 'l4', 'r4', 'cb'].map(async k => { tx[k] = await page(k); }));
  // листы: лицо и оборот
  const leaves = [['cf', 'l1'], ['r1', 'l2'], ['r2', 'l3'], ['r3', 'l4'], ['r4', 'cb']];
  const count = (NU + 1) * (NV + 1), pos = new Float32Array(count * 3), nrm = new Float32Array(count * 3), pin = new Float32Array(count * 2), uv = new Float32Array(count * 2), idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const n = j * (NU + 1) + i; uv[n * 2] = i / NU; uv[n * 2 + 1] = j / NV; if (i < NU && j < NV) idx.push(n, n + 1, n + NU + 1, n + 1, n + NU + 2, n + NU + 1); }
  const buf = (n, d, size, mode) => { const b = gl.createBuffer(), l = gl.getAttribLocation(pr, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, mode); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); return b; };
  const bp = buf('pos', pos, 3, gl.DYNAMIC_DRAW), bn = buf('nrm', nrm, 3, gl.DYNAMIC_DRAW); buf('uv', uv, 2, gl.STATIC_DRAW); const bq = buf('pin', pin, 2, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  // форма листа: t=0 лежит справа, t=1 слева; внешний нижний угол идёт первым
  function bend(t, level, fold = 0) {
    const W = .62, C = .16; let far = 0;
    for (let j = 0; j <= NV; j++) {
      const v = j / NV; let x = 0, z = 0;
      for (let i = 0; i <= NU; i++) {
        const s = i / NU, n = (j * (NU + 1) + i) * 3;
        if (i) { const m = (i - .5) / NU, f = smooth(0, 1, t * (1 + W + C) - W * (1 - m) - C * (1 - v)), rest = .58 * Math.exp(-m / .11) - .035 + fold;
          const a = rest * (1 - f) + (Math.PI - rest) * f; x += Math.cos(a) / NU; z += Math.sin(a) / NU; }
        pos[n] = x; pos[n + 1] = (.5 - v) * PH; pos[n + 2] = z + level; far = Math.abs(x) > Math.abs(far) ? x : far;
      }
    }
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const at = (a, b) => (clamp(b, 0, NV) * (NU + 1) + clamp(a, 0, NU)) * 3, l = at(i - 1, j), r = at(i + 1, j), a = at(i, j - 1), d = at(i, j + 1), n = at(i, j);
      const ux = pos[r] - pos[l], uy = pos[r + 1] - pos[l + 1], uz = pos[r + 2] - pos[l + 2], vx = pos[a] - pos[d], vy = pos[a + 1] - pos[d + 1], vz = pos[a + 2] - pos[d + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, q = Math.hypot(nx, ny, nz) || 1; nrm[n] = nx / q; nrm[n + 1] = ny / q; nrm[n + 2] = nz / q;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.bindBuffer(gl.ARRAY_BUFFER, bn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, nrm);
    const e = ((NV >> 1) * (NU + 1) + NU) * 3; return [pos[e], pos[e + 2]];
  }
  function setPin(left) {                                // left: лист лежит слева, на фото это правая обложка
    const T = left ? PIN.ft : PIN.bt, B = left ? PIN.fb : PIN.bb, n = T.length - 1, at = (P, u) => { const f = u * n, i = Math.min(n - 1, f | 0), t = f - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; };
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const a = at(T, i / NU), b = at(B, i / NU), v = j / NV, k = (j * (NU + 1) + i) * 2; pin[k] = a[0] + (b[0] - a[0]) * v; pin[k + 1] = a[1] + (b[1] - a[1]) * v; }
    gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pin);
  }
  const paint = () => gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return function drawMagazine({ W, H, dpr, x, y, scale, ry, roll, tilt, fold, alpha, flips, lamp, pin: pv }) {
    const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); canvas.style.opacity = alpha; if (alpha <= 0) return;
    const cy = Math.cos(ry), sy = Math.sin(ry), cr = Math.cos(roll), sr = Math.sin(roll), ct = Math.cos(tilt), st = Math.sin(tilt);
    // поворот вокруг корешка, наклон, крен
    const col = (x, y, z) => { const Y = y * ct - z * st, Z = y * st + z * ct; return [x * cr - Y * sr, x * sr + Y * cr, Z]; };
    gl.uniformMatrix3fv(u('rot'), false, [...col(cy, 0, -sy), ...col(0, 1, 0), ...col(sy, 0, cy)]);
    gl.uniform2f(u('res'), W, H); gl.uniform4f(u('view'), x, y, scale, 0); gl.uniform1f(u('alpha'), 1);
    gl.uniform3f(u('lamp'), (lamp.x - x) / scale, (y - lamp.y) / scale, 1.5); gl.uniform1f(u('gloss'), 1);
    gl.uniform4f(u('pinView'), 0, 0, 0, 0); gl.uniform1f(u('lock'), 0);
    const ts = [1, ...flips, 0], step = .0045, lvl = (i, t) => (-i * (1 - t) - (leaves.length - 1 - i) * t) * step;
    // мягкая тень под журналом
    gl.uniform1f(u('mode'), 2); gl.uniform4f(u('cover'), 0, 0, 1, 0); gl.depthMask(false);
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const n = (j * (NU + 1) + i) * 3; pos[n] = (i / NU - .5) * 2.8; pos[n + 1] = (.5 - j / NV) * 1.8; pos[n + 2] = -.07; }
    gl.uniform3f(u('shift'), 0, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); if (cy > 0) { gl.uniform1f(u('alpha'), smooth(0, 1, cy)); paint(); gl.uniform1f(u('alpha'), 1); } gl.depthMask(true);
    // где сейчас тень переворачиваемого листа
    const moving = ts.findIndex(t => t > .001 && t < .999); let shadow = [0, 0, 1, 0];
    if (moving > 0) { const [ex, ez] = bend(ts[moving], 0); shadow = [0, ex + ez * .55, 1, .50 * Math.sin(Math.PI * ts[moving])]; }
    // срез стопки: по несколько листов с каждой стороны
    gl.uniform1f(u('mode'), 1); gl.uniform4f(u('cover'), 0, 0, 1, 0);
    if (cy > .3) for (const side of [0, 1]) { bend(side, -.030, fold); for (let k = 5; k > 0; k--) { gl.uniform3f(u('shift'), (side ? -1 : 1) * k * .0032, -k * .0012, -k * .0022); paint(); } }
    gl.uniform3f(u('shift'), 0, 0, 0); gl.uniform1f(u('mode'), 0); gl.uniform4f(u('pinView'), pv.x, pv.y, pv.k, pv.lock); gl.uniform1f(u('lock'), pv.lock);
    leaves.forEach(([a, b], i) => {
      gl.uniform4f(u('cover'), ...(i === moving ? [0, 0, 1, 0] : shadow));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx[a]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx[b]);
      gl.uniform2f(u('toned'), i ? 1 : 0, i < leaves.length - 1 ? 1 : 0); gl.uniform2fv(u('leftTone'), LEFT); gl.uniform2fv(u('rightTone'), RIGHT);
      if (pv.lock > 0) setPin(ts[i] > .5);
      bend(ts[i], lvl(i, ts[i]), fold); paint();
    });
  };
}

async function start() {
  if (!gl) return plain();
  const [plate, button0, body0, pull0, man, wall, detail] = await Promise.all([...['plate', 'button', 'body', 'pull', 'man', 'wall', 'detail'].map(k => load(SRC[k])),
    document.fonts.load(`${WEIGHT} 80px ${FACE}`, NAME)]);

  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = {}; const u = n => U[n] ??= gl.getUniformLocation(pr, n);
  const tex = (unit, name, src, fmt = gl.RGB) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, fmt, fmt, gl.UNSIGNED_BYTE, src);
    gl.uniform1i(u(name), unit); return t; };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); tex(0, 'wall', wall); tex(3, 'man', man, gl.RGBA); tex(4, 'detail', detail); tex(1, 'plate', plate); tex(2, 'label');

  const label = document.createElement('canvas'), lc = label.getContext('2d');
  const warm = img => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = img.width; c.height = img.height; x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(246,235,226)'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(img, 0, 0); return c; };
  const button = warm(button0), body = warm(body0), pull = warm(pull0);
  let g = {};                                            // геометрия текущего экрана
  const stage = document.getElementById('stage'), headEl = document.getElementById('site-head');   // сцена начинается под меню
  const E = d => d > 0 ? d - g.L * (1 - Math.exp(-d / g.L)) : 0;
  // куда попадает точка застёгнутых джинсов (u от молнии, s сверху; i: 0 — левая половина, 1 — правая)
  // пояс и полоса ткани у края жёсткие, поэтому пуговица и петля держатся на своих местах
  const move = (u, s, i, S, X) => { const e = E(S - Math.max(s, g.Yw)), k = g.far[i] + (1 - g.far[i]) * Math.exp(-Math.max(u - g.firm[i], 0) / g.lam[i]);
    return [g.cx + (i ? 1 : -1) * (u + X[i] * e * k + (g.part || 0)), g.oy + s + g.P[i] * e * Math.exp(-u / g.drop)]; };

  function tooth(lit) {                                     // один зубец, рисуется один раз на размер экрана
    const k = g.dpr, q = g.q, w = 20 * q, h = 38 * q, c = document.createElement('canvas');
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k * q, k * q); x.translate(10, 12);
    const grad = x.createLinearGradient(-5, 0, 5, 0);
    [[0, '#272422'], [.16, '#8f8a85'], [.34, '#ddd6cf'], [.52, '#908a85'], [.78, '#433f3c'], [1, '#131211']].forEach(([o, z]) => grad.addColorStop(o, z));
    x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 4 * k * q; x.shadowOffsetX = 1.5 * k * q; x.shadowOffsetY = 2 * k * q;
    x.fillStyle = grad; x.beginPath(); x.roundRect(-4.4, -7, 8.8, 23, [3.4, 3.4, 2, 2]); x.fill();
    x.shadowColor = 'transparent';
    const over = x.createLinearGradient(0, -7, 0, 16);
    [[0, 'rgba(255,255,255,.34)'], [.14, 'rgba(255,255,255,0)'], [.62, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.72)']].forEach(([o, z]) => over.addColorStop(o, z));
    x.fillStyle = over; x.beginPath(); x.roundRect(-4.4, -7, 8.8, 23, [3.4, 3.4, 2, 2]); x.fill();
    x.fillStyle = 'rgba(0,0,0,.42)'; x.beginPath(); x.roundRect(-2, -3.6, 4, 5, 1.8); x.fill();
    if (lit) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.30)'; x.beginPath(); x.roundRect(-3.4, -6.4, 4.2, 20, 2); x.fill(); }
    return { c, w, h, ox: 10 * q, oy: 12 * q };
  }

  function layout() {
    const W = cloth.clientWidth, H = cloth.clientHeight, Hv = Math.min(H, VIEW.S - headEl.offsetHeight), dpr = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(6e6 / (W * H)))), tall = W < H * .9;
    const cx = W * (tall ? .59 : .57), sc = tall ? clamp(H / 1024 * .72, .5, 1) : Math.max(H / 1024, W * .52 / 890, cx / 890);
    const q = tall ? clamp(sc * .82, .45, 1) : clamp(sc, .4, 2);
    g = { W, H, Hv, dpr, tall, low: !tall && Hv < 440,   // Hv – видимая высота, когда панели браузера открыты
       cx, sc, q, oy: tall ? 24 : 8, L: H * .11, Yw: 222 * sc, drop: H * .5, far: [.42, .62], P: [.02, .15], firm: [300 * sc, 170 * sc] };
    g.Ls = Math.min(H * .37, 420 * q); g.S0 = g.Yw + .13 * g.Ls + 74 * q; g.S1 = H * 1.005 - g.oy;
    // насколько широко расходятся половины: слева меньше, чтобы осталось место названию
    const reach = E(g.S1 - g.Yw);
    g.X = [Math.min(.44, W * (tall ? .22 : .33) / reach), Math.min(1.02, W * (tall ? .33 : .31) / reach)];
    g.lam = g.X.map((x, i) => Math.max(120 * q, x * E(g.S1) * (1 - g.far[i]) / .62));
    for (const c of [cloth, metal, label]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    gl.viewport(0, 0, cloth.width, cloth.height);
    // фото: лицо и журнал по центру раскрытой ширинки
    const k = H * (tall ? .00062 : .00075), mid = cx + (g.X[1] - g.X[0]) * E(g.S1 - H * .3) * .5;
    g.photo = { w: 1870 * k, h: 1111 * k, x: mid - 850 * k, y: H * (tall ? .165 : .178) - 205 * k };
    gl.uniform2f(u('res'), W, H); gl.uniform2fv(u('far'), g.far); gl.uniform2fv(u('lam'), g.lam); gl.uniform2fv(u('P'), g.P); gl.uniform2fv(u('firm'), g.firm);
    for (const n of ['L', 'q', 'sc', 'cx', 'oy', 'Yw', 'drop', 'dpr']) gl.uniform1f(u(n), g[n]);
    drawName(); g.tooth = tooth(); g.lit = tooth(1); g.view = { x: 0, y: 0, z: 1 }; g.part = 0; drawn = -1;
  }

  // Название на экране (на старте) и во весь разрез на стене за парнем
  function drawName() {
    const { W, H, dpr, q, sc, cx, tall } = g, left = title.parentElement.offsetLeft, room = cx - g.Ls * .366 / 2 - 26 - left, free = cx - 32 * q - 10 - left;
    const wide = (t, z) => { lc.font = `${WEIGHT} ${z}px ${FACE}`; lc.letterSpacing = `${.005 * z}px`; return lc.measureText(t).width; };
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.fillStyle = '#000'; lc.fillRect(0, 0, label.width, label.height); lc.scale(dpr, dpr);
    title.style.setProperty('--size', `${Math.min((tall ? free : room) / wide(tall ? 'ДЖИНСЫ' : NAME, 100) * 100, g.Hv * (g.Hv < 620 ? .25 : .30))}px`);
    // самое длинное слово подписи не заходит на молнию, даже если в системе крупный шрифт
    lc.font = '400 100px Manrope'; lc.letterSpacing = tall ? '3px' : '14px'; title.parentElement.style.maxWidth = tall ? `${free + 6}px` : ''; title.parentElement.style.setProperty('--fit', `${(tall ? free : room) / lc.measureText('СОВРЕМЕННЫЙ').width * 100}px`);
    title.lastElementChild.style.display = tall ? 'block' : 'inline';
    const xl = move(0, 0, 0, g.S1, g.X)[0], xr = move(0, g.Yw, 1, g.S1, g.X)[0] - 6 * sc, pad = (xr - xl) * .045;
    const z = (xr - xl - pad * 2) / wide(NAME, 100) * 100, top = g.photo.y + 205 * g.photo.h / 1111 - (tall ? z * .52 : z * .17);
    wide(NAME, z); lc.fillStyle = '#fff'; lc.textBaseline = 'alphabetic'; lc.fillText(NAME, xl + pad, top + z * .7);
    gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, label);
  }

  // металл с живым бликом: полоса света идёт по детали вслед за лампой
  const scratch = document.createElement('canvas'), sx = scratch.getContext('2d');
  function shine(img, w, h, x, y, power) {
    const k = g.dpr; scratch.width = Math.ceil(w * k); scratch.height = Math.ceil(h * k); sx.scale(k, k); sx.imageSmoothingQuality = 'high';
    sx.drawImage(img, 0, 0, w, h);
    const V = g.view, dx = (lamp.x - V.x) / V.z - x, dy = (lamp.y - V.y) / V.z - y, d = Math.hypot(dx, dy), near = Math.exp(-d * d / (g.H * g.H * .22)) * power;
    const cx = w / 2 + clamp(dx * .35, -w * .8, w * .8), cy = h / 2 + clamp(dy * .55, -h * .6, h * .6), gr = sx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h * .42));
    const c = Math.round(120 * near); gr.addColorStop(0, `rgb(${c},${c},${c})`); gr.addColorStop(.35, `rgb(${c * .45 | 0},${c * .45 | 0},${c * .45 | 0})`); gr.addColorStop(1, '#000');
    sx.globalCompositeOperation = 'color-dodge'; sx.fillStyle = gr; sx.fillRect(0, 0, w, h);
    sx.globalCompositeOperation = 'destination-in'; sx.drawImage(img, 0, 0, w, h); return scratch;
  }

  function draw(p) {
    const { W, H, dpr, q, sc, cx, Yw } = g, e0 = smooth(-.12, 1.12, 0), k = (smooth(-.12, 1.12, p) - e0) / (1 - 2 * e0);
    const S = g.S0 + (g.S1 - g.S0) * k, go = .34 + .66 * smooth(0, .45, p), X = [g.X[0] * go, g.X[1] * go];
    gl.uniform1f(u('S'), S); gl.uniform2fv(u('X'), X); gl.uniform1f(u('open'), smooth(.02, .30, p));
        // парень и надпись на стене неподвижны: двигается только ткань перед ними
    const f = g.photo; gl.uniform2f(u('photoSize'), f.w, f.h); gl.uniform2f(u('photoOff'), f.x, f.y); gl.uniform2f(u('wallOff'), 0, 0);
    const V = g.view, lit = { x: (lamp.x - V.x) / V.z, y: (lamp.y - V.y) / V.z }; gl.uniform3f(u('zoom'), V.x, V.y, V.z); gl.uniform1f(u('part'), g.part); gl.uniform2f(u('lamp'), lit.x, lit.y); gl.uniform1f(u('glow'), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const set = (x, y, r, fy = 1) => { const c = Math.cos(r) * dpr * V.z, s = Math.sin(r) * dpr * V.z; ctx.setTransform(c, s, -s * fy, c * fy, (x * V.z + V.x) * dpr, (y * V.z + V.y) * dpr); };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, metal.width, metal.height); ctx.shadowColor = 'transparent';
    // зубцы: шагаем вдоль края от бегунка, чтобы расстояние между ними не растягивалось
    const step = 18 * q, tt = g.tooth, put = (x, y, r, sd) => { set(x, y, r, sd); ctx.drawImage(tt.c, -tt.ox, -tt.oy, tt.w, tt.h);
      const l = Math.exp(-((x - lit.x) ** 2 + (y - lit.y) ** 2) / (H * H * .07)); if (l > .04) { ctx.globalAlpha = l; ctx.drawImage(g.lit.c, -tt.ox, -tt.oy, tt.w, tt.h); ctx.globalAlpha = 1; } };
    for (const i of [0, 1]) {
      const sd = i ? -1 : 1, ph = i ? .5 : 0, first = Math.ceil(S / step - ph);
      for (let n = first; (n + ph) * step < H + step; n++) put(cx, g.oy + (n + ph) * step, Math.PI / 2, sd);
      let s = S, [x, y] = move(0, s, i, S, X), need = S - (first - 1 + ph) * step, run = 0;
      while (s > Yw + 7 * q) {
        s -= 1.5; const [nx, ny] = move(0, s, i, S, X); run += Math.hypot(nx - x, ny - y);
        if (run >= need) { put(nx, ny, Math.atan2(y - ny, x - nx), sd); need += step; }
        x = nx; y = ny;
      }
    }
    // пуговица: остаётся круглой, едет вместе с поясом
    const bt = move(157 * sc, 98 * sc, 0, S, X), bs = 156 * sc;
    ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 16 * sc * dpr; ctx.shadowOffsetX = 4 * sc * dpr; ctx.shadowOffsetY = 9 * sc * dpr;
    set(bt[0], bt[1], 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(shine(button, bs, bs, bt[0], bt[1], .9), -bs / 2, -bs / 2, bs, bs);
    // бегунок
    const kk = g.Ls / 972, lw = pull.width * kk, x0 = -lw / 2, y0 = -.13 * g.Ls, bh = body.height * kk;
    const shade = (b, x, y) => { ctx.shadowColor = 'rgba(0,0,0,.78)'; ctx.shadowBlur = b * q * dpr; ctx.shadowOffsetX = x * q * dpr; ctx.shadowOffsetY = y * q * dpr; };
    const by = S + g.oy + y0;
    shade(26, 6, 12); if (g.part > 2) { ctx.shadowColor = 'transparent'; return; }
    set(cx, S + g.oy, 0); ctx.drawImage(shine(body, lw, bh, cx, by + bh / 2, 1), x0, y0, lw, bh);
    const pinY = y0 + 430 * kk;                          // ось, на которой висит язычок
    shade(24, 9, 16); set(cx, S + g.oy + pinY, 0); ctx.drawImage(shine(pull, lw, pull.height * kk, cx, by + g.Ls * .6, 1), x0, y0 - pinY, lw, pull.height * kk);
    ctx.shadowColor = 'transparent'; set(cx, S + g.oy, 0);
    ctx.drawImage(body, 129, 0, 104, 480, x0 + 129 * kk, y0, 104 * kk, 480 * kk);
  }

  // полёт к журналу. До m=.55 камера просто приближается к журналу в руках парня; затем этот же журнал
  // (объёмная модель лежит точно поверх сфотографированного) отделяется от погасшей сцены и поворачивается к нам
  const shadeEl = document.getElementById('shade'), pagesEl = document.getElementById('pages');
  let magazine = null, corner = 0, spread = 0, leaf = 0; const mix = (a, b, t) => a + (b - a) * t;
  const navEl = document.getElementById('mag-nav'), prevEl = document.getElementById('mag-prev'), nextEl = document.getElementById('mag-next'), dots = [...navEl.querySelectorAll('.mag-dots button')];
  function controls(on, edge) {                          // стрелки стоят под журналом, посередине свободного места
    navEl.classList.toggle('on', on); navEl.classList.toggle('side', g.low); const h = navEl.offsetHeight, free = g.Hv - edge - h;
    if (g.low) { navEl.style.top = `${(g.Hv - h) / 2}px`; return; }      // телефон боком: стрелки по сторонам журнала
    navEl.style.top = `${edge + (g.tall ? Math.min(32, free / 2) : free * .5)}px`;
  }
  function approach(at) {                                // положение камеры
    const { W, Hv: H, photo: f, tall } = g, m = clamp((at - FLY[0]) / FLY[1], 0, 1), kp = f.h / 1111, e = smooth(0, .56, m);
    const z1 = Math.max(Math.min(H * .80 / (368 * kp), W * .92 / (530 * kp)), 1.35), z = Math.pow(z1, e), way = z1 > 1 ? (z - 1) / (z1 - 1) : e;
    const cx = f.x + 871 * kp, cy = f.y + 717 * kp; g.part = W * (tall ? .34 : .07) * smooth(.04, .50, m); g.view = { z, x: mix(cx, W * .5, way) - cx * z, y: mix(cy, H * .5, way) - cy * z };
  }
  function fly(at) {
    const { W, H: full, Hv: H, dpr, photo: f, tall, view: V } = g, m = clamp((at - FLY[0]) / FLY[1], 0, 1), kp = f.h / 1111;
    const px = kp * V.z, ox = f.x * V.z + V.x, oy = f.y * V.z + V.y, turn = smooth(.64, .98, m), s0 = 296 * px / (8 / 7) * 1.1;
    const s1 = tall ? Math.min(W * .93, H * .72 / (8 / 7)) : g.low ? Math.min((W - 180) / 2, (H - 36) / (8 / 7)) : Math.min(W * .455, Math.min(H * .82, H - 148) / (8 / 7)), x1 = tall ? (W - s1) / 2 : W / 2;
    const x = mix(ox + 857 * px, x1, turn), y = mix(oy + 761 * px, H * .5, turn), s = mix(s0, s1, turn);
    shadeEl.style.opacity = smooth(.57, .70, m); cloth.style.visibility = metal.style.visibility = m > .72 ? 'hidden' : '';
    // если вернуться вверх, журнал сам складывается на первый разворот
    if (m < .8 && spread + leaf) { leaf = spread = 0; marks(); }
    const shown = leaf * smooth(.82, .99, m), flips = [0, 1, 2].map(i => smooth(0, 1, clamp(shown - i, 0, 1)));
    if (leaf === spread && spread < LAST) flips[spread] = corner * .2;
    controls(m > .985, H * .5 + s1 * 4 / 7);
    magazine({ W, H: full, dpr, x, y, scale: s, ry: Math.PI * (1 - turn), roll: -.27 * (1 - turn), tilt: .5 * (1 - turn), fold: .5 * (1 - turn), alpha: smooth(.52, .60, m), flips, lamp,
      pin: { x: ox, y: oy, k: px, lock: 1 - smooth(.62, .80, m) } });
    stage.style.cursor = m > .99 ? 'pointer' : '';
  }

  let drawn = -1, now = null, raf = 0;
  const goal = () => { const top = headEl.offsetHeight - hero.getBoundingClientRect().top, span = Math.max(1, hero.offsetHeight - g.H); return clamp(top / span, 0, 1) * (document.getElementById('hero-root').classList.contains('short') ? ZIP : TOTAL); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  // лампа идёт за курсором, а без него держится у бегунка
  let lamp = { x: 0, y: 0 }, mouse = null, oldS = null, time = 0;
  const ease = (o, k, to, f) => { const d = to - o[k]; o[k] = Math.abs(d) < .0008 * (k === 'x' || k === 'y' ? Math.max(1, Math.abs(to)) : 1) ? to : o[k] + d * f; return o[k] !== to; };
  const tick = t => {
    raf = 0; const to = goal(), { W, H, cx } = g, dt = clamp((t - time) / 16.7, .1, 12) || 1; time = t;
    now = now === null || calm.matches || Math.abs(to - now) < .0004 ? to : now + (to - now) * (1 - Math.pow(1 - SMOOTH, dt));   // одинаково плавно при 30, 60 и 120 кадрах
    const p = clamp(now / ZIP, 0, 1), inMag = now > FLY[0] + FLY[1] * .6, S = g.S0 + (g.S1 - g.S0) * p;
    // без курсора лампа держится у бегунка, а над журналом медленно идёт вслед за скроллом
    const goalX = mouse ? mouse.x : inMag ? W * (.5 + .34 * Math.sin((now + leaf) * 2.1)) : cx - W * .10, goalY = mouse ? mouse.y : inMag ? H * .3 : Math.min(S + H * .16, H * .72);
    if (oldS === null) { lamp.x = goalX; lamp.y = goalY; }
    const f = calm.matches ? 1 : 1 - Math.pow(.91, dt); let busy = ease(lamp, 'x', goalX, f); busy = ease(lamp, 'y', goalY, f) || busy;
    oldS = S;
    if (magazine) { const m = mouse && !calm.matches && now >= FLY[0] + FLY[1] - .02 && spread < LAST && mouse.x > W * .72 && mouse.y > H * .55 ? 1 : 0; if (corner !== m) { corner = Math.abs(m - corner) < .004 ? m : corner + (m - corner) * f * .9; busy = true; } }
    if (leaf !== spread) { const d = spread - leaf, v = dt * 16.7 / TURN * Math.max(1, Math.abs(d)); leaf = calm.matches || Math.abs(d) <= v ? spread : leaf + Math.sign(d) * v; busy = true; }
    title.parentElement.style.opacity = 1 - smooth(.10, .30, p);   // надпись обложки гаснет в начале скролла
    if (busy || now !== drawn) { if (magazine) approach(now); if (now < FLY[0] + FLY[1] * .73 || drawn < 0) draw(p); if (magazine) fly(now); drawn = now; }
    if (busy || now !== to) wake();
  };
  const wake = () => { raf ||= requestAnimationFrame(tick); };
  stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = stage.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; wake(); });
  stage.addEventListener('pointerleave', () => { mouse = null; wake(); });
  // журнал листают стрелки, щелчок по странице, смахивание и клавиши ← →
  const opened = () => magazine && now >= FLY[0] + FLY[1] * .985;
  const go = to => { if (!opened()) return; spread = clamp(to, 0, LAST); marks(); wake(); };
  const marks = () => { prevEl.disabled = spread === 0; nextEl.disabled = spread === LAST; dots.forEach((d, i) => d.setAttribute('aria-current', i === spread)); };
  prevEl.onclick = () => go(spread - 1); nextEl.onclick = () => go(spread + 1); dots.forEach((d, i) => { d.onclick = () => go(i); }); marks();
  let touch = null, swiped = 0;
  stage.addEventListener('click', e => { if (e.target.closest('.mag-nav') || e.timeStamp - swiped < 400) return; go(spread + (e.clientX > innerWidth * (g.tall ? .35 : .5) ? 1 : -1)); });
  stage.addEventListener('pointerdown', e => { touch = e.pointerType === 'mouse' ? null : e.clientX; });
  stage.addEventListener('pointerup', e => { if (touch === null) return; const d = e.clientX - touch; touch = null; if (Math.abs(d) > 40) { swiped = e.timeStamp; go(spread - Math.sign(d)); } });
  addEventListener('keydown', e => { if (!/^Arrow(Left|Right)$/.test(e.key) || e.target.closest('input') || stage.getBoundingClientRect().bottom < innerHeight * .6) return; go(spread + (e.key === 'ArrowRight' ? 1 : -1)); });
  layout(); tick(performance.now());
  // первый экран нарисован: ждём шрифты и убираем кружок загрузки
  await Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 4000))]);
  await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); window.siteReady?.();
  await new Promise(ok => setTimeout(ok, 600));           // журнал готовим после того, как кружок плавно исчез
  try { magazine = await makeMagazine(pagesEl); } catch (e) { console.error(e); }
  if (!magazine) document.getElementById('hero-root').classList.add('short');
  drawn = -1; wake();
  addEventListener('scroll', wake, { passive: true });
  const ro = new ResizeObserver(() => { layout(); wake(); }); ro.observe(cloth);
  cloth.addEventListener('webglcontextlost', plain);
}
start().catch(e => { console.error(e); plain(); });
}
