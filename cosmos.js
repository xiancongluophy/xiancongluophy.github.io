// Two views of the same point field. The transition and light trails are illustrative.
(()=>{
const T=window.THREE, surface=$('#space'), pad=$('.model');
const ease=(start,end,value)=>{const k=Math.max(0,Math.min(1,(value-start)/(end-start)));return k*k*(3-2*k)};
const lead=$('.lead-wrap'),intro=$('.hello'),bio=$('.hello>div');
const chapters=all('.chapter');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function progress(h){
 const distance=Math.max(1,lead.offsetHeight-intro.offsetHeight);
 return Math.min(1,Math.max(0,(scrollY-Math.max(0,intro.offsetHeight-h))/distance));
}
function journey(p){
 const quiet=reduced.matches;
 const fly=quiet?0:ease(.17,.59,p)*(1-ease(.59,.88,p));
 const zoom=quiet?1:1-.16*ease(.02,.24,p)+1.44*fly-(innerWidth<640?.225:.134)*ease(.65,.87,p);
 return {zoom,fly,turn:quiet?0:ease(.12,.89,p)*1.42,blend:ease(.42,.86,p)};
}
// The body follows a fixed oval. As the jaws advance, the surface slides
// through them and a compression wave travels away from the throat.
function swallow(w,h,p,t,yaw){
 const quiet=reduced.matches;
 const rx=Math.min(w*.451,h*.505),ry=Math.min(h*.388,w*.72);
 const k=quiet?0:Math.min(1,p/.505),step=k*k*(3-2*k);
 const edge=Math.hypot(.52*w/rx,.54*h/ry)*1.22;
 const grow=1+(edge-1)*Math.pow(k,2.55);
 const pull=step*4.77;
 const rhythm=pull*5.2+t*1.46;
 // Each forward strike is followed by a short hold while the jaw grips.
 const feed=pull*.86+.057*t-.048*Math.sin(rhythm);
 const chew=(.5-.5*Math.cos(rhythm-.6))**1.45;
 return {visible:p<.515,rx:rx*grow,ry:ry*grow,
  head:-.48+pull+.12*Math.sin(t*.31)+yaw*.52-.096*Math.sin(rhythm)+.028*chew,
  feed,gape:chew,opacity:quiet?1-ease(.18,.49,p):1};
}
function traceSerpent(ctx,w,h,p,t,yaw){
 const f=swallow(w,h,p,t,yaw);if(!f.visible)return;
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=f.opacity;
 const b=Math.min(f.rx,f.ry);
 const at=(s,r=0)=>[(f.rx+r*b)*Math.sin(s+f.head),-(f.ry+r*b)*Math.cos(s+f.head)];
 ctx.lineCap='round';
 for(let i=0;i<490;i++){
  const s=-6.45+i*.01254,r=.018+.044*ease(-6.45,-5.17,s);
  const shine=.5+.5*Math.cos((s+f.feed)*20.);
  ctx.beginPath();ctx.moveTo(...at(s));ctx.lineTo(...at(s+.015));ctx.lineWidth=2*r*b;
  ctx.strokeStyle=shine>.95?'#e0be8c':i%3===1?'#3666a2':'#213756';ctx.stroke();
  ctx.beginPath();ctx.moveTo(...at(s,r*.62));ctx.lineTo(...at(s+.016,r*.62));
  ctx.lineWidth=.013*b;ctx.strokeStyle='#99d9ff';ctx.stroke()
 }
 const shape=(pts,col)=>{
  ctx.beginPath();for(const [s,r] of pts)ctx.lineTo(...at(s,r));ctx.closePath();
  ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#a8eaff';ctx.lineWidth=b*.005;ctx.stroke()
 };
 shape([[-.39,-.033],[-.37,.04],[-.23,.105],[-.14,.115],[.04,.07],[.053,.023],[-.13,.01],[-.23,-.034]],'#3f6596');
 shape([[-.31,-.02],[-.21,-.083],[.02,-.05-.032*f.gape],[.02,-.02-.032*f.gape],[-.17,-.026]],'#cba47a');
 shape([[-.057,.02],[-.043,-.029],[-.03,.02]],'#ffe1b1');
 ctx.translate(...at(-.125,.063));ctx.rotate(f.head-.125);
 for(const [r,v,c] of [[.043,.04,'#09162c'],[.031,.029,'#ffb342'],[.007,.023,'#080e16']]){
  ctx.beginPath();ctx.ellipse(0,0,b*r,b*v,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
 }
 ctx.restore()
}

function narrative(){
 const h=innerHeight,p=progress(h),calm=reduced.matches||root.classList.contains("static");
 const exit=calm?0:ease(.035,.227,p);
 bio.style.opacity=1-exit;
 root.classList.toggle('crossing',p>.005&&p<.43);
 bio.style.transform=calm?'none':'perspective(1050px) translate3d(0,'+(-3*exit)+'vh,'+(98*exit)+'px)';
 bio.inert=exit>.97;
 if(exit===1)bio.style.transform="none";
 root.style.setProperty('--exit',exit);
 root.style.setProperty('--trip',p);
 for(const ch of chapters){
  const r=ch.getBoundingClientRect(),f=calm?1:ease(.04,.54,1-r.top/h);
  ch.style.setProperty('--arrive',f);
 }
}
addEventListener('scroll',narrative,{passive:true});addEventListener('resize',narrative);
new ResizeObserver(narrative).observe(lead);
new MutationObserver(narrative).observe(root,{attributes:true,attributeFilter:['class','lang']});
narrative();
let renderer;
let substitute;
function fallback(){
 if(substitute)return;
 const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
 if(!ctx){root.classList.add('static');pad.tabIndex=-1;return}
 substitute=canvas;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%';surface.after(canvas);surface.style.visibility='hidden';
 let seed=852,elapsed=0,prev=0,refresh=true,yaw=0,drag,anchor=0;
 const r=()=>((seed=seed*16807%2147483647)/2147483647);
 const cloud=Array.from({length:10500},()=>{
  const a=r()*.98,b=-4.82*Math.log(1+3*a)+Math.floor(r()*2)*Math.PI+(r()-.5)*.67;
  const x=a*Math.cos(b)+(r()-.5)*.08,y=a*Math.sin(b)+(r()-.5)*.08;
  const k=Math.floor(r()*4),axis=k*Math.PI*.5+.78+(r()+r()-1)*.72,l=.20+(r()+r()+r()-1.5)*.46+.27*r();
  return [x,y,l*Math.cos(axis),l*Math.sin(axis),k%2,r()]
 });
 function paint(now){
  if(!canvas.isConnected)return;
  requestAnimationFrame(paint);
  if(!refresh&&(paused||now-prev<40))return;
  refresh=false;if(!paused)elapsed+=Math.min(.065,(now-prev)/1000);prev=now;
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5),box=pad.getBoundingClientRect();
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  const small=w<=820,area=$('#research').getBoundingClientRect();
  const fade=Math.max(0,Math.min(1,(h-area.top)/(.58*h),area.bottom/(.52*h)));
  if(fade===1||(small&&mode>=2))return;
  const p=progress(h),motion=journey(p),m=motion.blend,turn=yaw+elapsed*.123+motion.turn;
  const center=area.bottom>h;
  const size=center?heroSize(w,h)*motion.zoom:Math.min(box.width*.46,box.height*.51);
  ctx.translate(center?w*.5:box.left+box.width*.5,center?h*.5:box.top+box.height*.5);ctx.rotate(-.4);
  ctx.globalCompositeOperation='lighter';
  const cos=Math.cos(turn),sin=Math.sin(turn);
  for(const [x,y,u,v,k,b] of cloud){
   const X=(1-m)*(x*cos-y*sin)+m*(u*cos-v*sin),Y=(1-m)*.51*(x*sin+y*cos)+m*(u*sin+v*cos);
   ctx.globalAlpha=(.22+.6*b)*(1-fade);ctx.fillStyle=k?'#8cbeff':'#b789ff';
   ctx.fillRect(size*X,size*Y,.63+b,.63+b)
  }
  ctx.globalAlpha=1-fade;
  const glow=ctx.createRadialGradient(0,0,0,0,0,size*.47);glow.addColorStop(0,m<.5?'#ffe9e0':'#7fa3f3');glow.addColorStop(.3,'#887bfb65');glow.addColorStop(1,'#705fed00');
  ctx.fillStyle=glow;ctx.fillRect(-size,-size,2*size,2*size);
  if(m>.35)for(let i=0;i<3;i++){
   ctx.rotate(Math.PI/3);ctx.strokeStyle='#a7a5ff90';ctx.beginPath();ctx.ellipse(0,0,.94*size,.36*size,0,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle='#effaff';ctx.beginPath();ctx.arc(.94*size*Math.cos(3*turn+i),.36*size*Math.sin(3*turn+i),3,0,Math.PI*2);ctx.fill()
  }
  ctx.rotate(.4);traceSerpent(ctx,w,h,p,elapsed,yaw);
 }
 for(const name of ['scroll','resize'])addEventListener(name,()=>refresh=true,{passive:true});
 pad.addEventListener('pointerdown',e=>{drag=e.clientX;anchor=yaw;pad.setPointerCapture(e.pointerId)});
 pad.addEventListener('pointermove',e=>{if(drag!==undefined){yaw=anchor+(e.clientX-drag)*.01;refresh=true}});
 pad.addEventListener('lostpointercapture',()=>drag=undefined);
 pad.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){yaw+=e.key==='ArrowLeft'?-.25:.25;refresh=true;e.preventDefault()}});
 requestAnimationFrame(paint)
}
function heroSize(w,h){
 return Math.min(h*.665,w*(w<640?.843:.65))
}
try{renderer=new T.WebGLRenderer({canvas:surface,alpha:false,antialias:false,powerPreference:'high-performance'})}
catch{fallback();return}
renderer.debug.onShaderError=(gl,p,v,f)=>{console.error(gl.getShaderInfoLog(v),gl.getShaderInfoLog(f));fallback()};
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
surface.addEventListener('webglcontextrestored',()=>{root.classList.remove('static');substitute?.remove();substitute=null;surface.style.visibility='';pad.tabIndex=0;dirty=layout=true});
const world=new T.Scene(),camera=new T.Camera();
let s=71849;
const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),tau=2*Math.PI,gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(tau*rnd());
const tex=new T.DataTexture(Uint8Array.from({length:256*256*4},()=>Math.floor(rnd()*256)),256,256);
tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
const uniforms={};
for(const [k,v] of Object.entries({noiseMap:tex,screenSize:new T.Vector2,centre:new T.Vector2,unit:1,px:1,fade:1,clock:0,turn:0,lean:0,morph:0,ripple:20,focus:0,pan:new T.Vector2,warp:0,travel:0,dive:0}))uniforms[k]={value:v};
const common=`
 uniform sampler2D noiseMap;
 uniform vec2 screenSize, centre, pan;
 uniform float unit,px,clock,turn,lean,morph,ripple,fade,focus,warp,travel,dive;
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 float roll(){return .36 + lean*.5 + .035*sin(clock*.19)+focus*.09-.62*dive;}
 float tilt(){return clamp(.405+lean+.04*sin(clock*.22)+focus*.13-.32*dive,.095,.94);}
 float spin(){return turn+.054*clock;}
`;
const fragment=common+`
float noise(vec2 p){return texture2D(noiseMap,(p+.5)/256.).x;}
float clouds(vec2 p){
 float v=0.,amp=.54;
 for(int i=0;i<6;i++){v+=amp*noise(p);amp*=.51;p=mat2(1.6,1.24,-1.24,1.6)*p+vec2(7.21,4.13);}
 return v;
}
vec3 spiral(vec2 v){
 float r=length(v);
 float n=clouds(v*6.+3.2);
 float gas=clouds(v*17.+n*1.9);
 float fine=texture2D(noiseMap,v*1.75).y;
 float a=atan(v.y,v.x)+5.05*log(1.+r*2.9)-.95+(n-.5)*1.36;
 float arm=pow(.5+.5*cos(2.*a),4.)+.48*pow(.5+.5*cos(4.*a+1.35+gas*2.),6.);
 float dust=.5+.5*cos(2.*a+.72+gas*.8);
 float band=(.23+1.24*arm)*pow(max(.02,gas*1.92),2.6)*(.52+n);
 float window=(1.-smoothstep(.49,1.29,r))*(.48+.52*exp(-r*r*3.));
 float star=pow(gas*1.7,3.2)*(.32+.68*fine);
 vec3 lilac=mix(vec3(.21,.32,.78),vec3(.7,.28,.73),smoothstep(.39,.73,n));
 vec3 ribbon=mix(lilac,vec3(.4,.71,1.),smoothstep(.35,.74,gas));
 vec3 col=(ribbon*(.52*band+.18*star*arm)+lilac*.16*gas)*window;
 col+=vec3(.52,.38,.79)*exp(-r*r*4.)*.21;
 col+=vec3(1.,.57,.34)*exp(-r*7.)*(1.54+gas);
 col*=1.-.84*pow(dust,4.)*smoothstep(.04,.36,r)*smoothstep(.2,.58,n);
 col+=vec3(1.,.87,.68)*exp(-r*r*76.)*1.27;
 return col;
}
void main(){
 vec2 frag=gl_FragCoord.xy;
 vec2 p=(frag-centre)/unit;
 float radius=length(p);
 vec2 uv=frag/screenSize;
 vec2 neb=frag/screenSize.y + pan*.013+vec2(.003*clock,0.);
 float veil=clouds(neb*2.8+32.);
 vec3 dark=vec3(.004,.008,.024)+vec3(.012,.017,.035)*veil;
 dark+=vec3(.021,.023,.081)*exp(-radius*radius*.76)*fade;
 dark+=vec3(.03,.022,.086)*pow(max(veil-.38,0.)*2.3,2.)*(.32+.68*uv.x);
 dark+=vec3(.015,.043,.092)*exp(-length(uv-vec2(.21,1.15))*2.7);
 if(radius>2.15||fade<.02){gl_FragColor=vec4(dark,1.);return;}
 vec2 xy=rot(-roll())*p;
 float foreshortening=max(.15,tilt()+xy.y*sqrt(1.-tilt()*tilt())/3.3);
 vec2 disc=vec2(xy.x*tilt(),xy.y)/foreshortening;
 vec3 color=vec3(.0);
 if(length(disc)<1.33&&morph<.999)color+=spiral(rot(-spin())*disc)*(1.-morph);
 color+=vec3(.08,.15,.358)*exp(-dot(disc,disc)*1.77)*(1.-morph);
 color+=vec3(.28,.105,.193)*exp(-radius*radius*5.)*(1.-morph);
 if(morph>.001){
  // Project the signed lobes along the viewing direction to colour their diffuse glow.
  vec2 q=(rot(-turn-.18*clock-.12)*p)/vec2(1.+warp,.96-warp*.65);
  float k=.38*sin(clock*.52)+.22+lean;
  float a=q.x*q.y;
  float shape=pow(abs(a*cos(k)),2.)+pow(abs(q.y*sin(k)),2.)*.045;
  float density=shape*exp(-length(q)*10.)*980.;
  color+=mix(vec3(.08,.62,1.),vec3(.58,.14,1.),smoothstep(-.043,.043,a))*density*morph;
  color+=vec3(.36,.55,1.)*exp(-radius*radius*88.)*morph;
 }
 color+=vec3(1.,.68,.5)*exp(-radius*radius*188.)*(1.-morph);
 float crosslight=exp(-abs(p.y)*290.-abs(p.x)*7.)+.52*exp(-abs(p.x)*430.-abs(p.y)*19.);
 color+=vec3(.79,.73,.87)*crosslight;
 color=vec3(1.)-exp(-color*1.11);
 float wave=exp(-abs(radius-ripple*.72)*59.)*exp(-ripple*1.55);
 color+=vec3(.29,.64,.98)*wave;
 color+=vec3(.23,.56,1.)*exp(-radius*radius*20.)*dive*.22;
 gl_FragColor=vec4(dark+color*fade,1.);
}`;
const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fragment}));
plane.frustumCulled=false;world.add(plane);
const mobile=matchMedia('(max-width:820px)');
const count=mobile.matches?47000:94000,background=mobile.matches?1200:2850;
const pts=[],other=[],colors=[],attr=[];
for(let i=0;i<count+background;i++){
 const deep=i<background;
 let r=Math.pow(rnd(),.85),size=.5+Math.pow(rnd(),5)*1.32,light=.24+rnd()*.73;
 if(deep){
  const x=rnd(),y=rnd();
  pts.push(x,y,rnd());other.push(0,0,0);
  colors.push(.72+rnd()*.26,.76+rnd()*.22,1);
  size=.44+Math.pow(rnd(),5)*1.8;
  if(i%55===0)size=5+11*rnd();
  attr.push(size,rnd(),-1,(.16+.66*rnd())*(x>.48||y<.15||y>.83?1:.37));continue
 }
 let arm=Math.floor(rnd()*2)*Math.PI;
 if(i%5===0)arm+=.97;
 let a=arm+.95-5.05*Math.log(1.+r*2.9)+gauss()*(.14+.1*(1.-r));
 if(i%4===0)a=tau*rnd();
 let scatter=rnd()*.04;
 let x=r*Math.cos(a)+gauss()*scatter,y=r*Math.sin(a)+gauss()*scatter,z=gauss()*(.028+.065*Math.exp(-r*7.));
 if(i%14===0)z*=2.6;
 pts.push(x,y,z);
 // Hydrogen-like 3d angular density, with a compressed radial scale for display.
 let u,v,w;
 do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*2-1}while(u*u+v*v+w*w>1||rnd()>4*u*u*v*v);
 let rad=-Math.log(Math.max(1e-14,rnd()*rnd()*rnd()*rnd()*rnd()*rnd()*rnd()))*.074;
 const norm=Math.hypot(u,v,w)||1;
 other.push(rad*u/norm,rad*v/norm,rad*w/norm);
 const c=rnd(),warm=r<.21&&rnd()>.22;
 if(warm)colors.push(1,.79+.21*c,.56+.4*c);
 else if(c<.23)colors.push(.9,.49,.93);
 else if(c<.73)colors.push(.36,.64,1.);
 else colors.push(.94,.94,1.);
 if(i%95===0){size=2+rnd()*3;light*=1.45}
 if(i%735===0){size=7+rnd()*10;light*=1.55}
 attr.push(size,rnd(),u*v>0?1:0,light);
}
const geometry=new T.BufferGeometry;
for(const [name,data,k] of [['position',pts,3],['orbital',other,3],['tint',colors,3],['params',attr,4]])geometry.setAttribute(name,new T.Float32BufferAttribute(data,k));
const stars=new T.Points(geometry,new T.ShaderMaterial({
 uniforms,depthWrite:false,depthTest:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:common+`
 attribute vec3 orbital,tint;
 attribute vec4 params;
 varying vec3 colour;
 varying float starSize;
 void main(){
  float size=params.x;
  float seed=params.y;
  bool farAway=params.z<0.;
  float pulse=.83+.17*sin(2.*clock+seed*82.+sin(seed*73.+clock));
  vec2 clip;
  colour=tint*params.w*pulse;
  if(farAway){
   vec2 coord=position.xy+vec2(.0007,.00056)*clock*(.16+position.z)+pan*.052*position.z;
   clip=fract(coord)*2.-1.;
   float focusZ=position.z;
   clip*=1.+(2.6*dive)*focusZ*focusZ;
   size*=1.+2.6*focusZ*focusZ*dive;
   colour*=.88+focusZ*dive;
   if(size>4.)colour*=1.9;
   if(screenSize.x<screenSize.y)colour*=.43+.44*(1.-smoothstep(.9,1.45,length((coord*screenSize-centre)/unit)));
  }else{
   vec3 g=position;
   g.xy=rot(spin())*g.xy;
   g.yz=mat2(tilt(),sqrt(1.-tilt()*tilt()),-sqrt(1.-tilt()*tilt()),tilt())*g.yz;
   g.xy=rot(roll())*g.xy;
   vec3 q=orbital;
   q.xz=rot(.38*sin(clock*.52)+.22+lean)*q.xz;
   q.xy*=vec2(1.+warp,.96-warp*.65);
   q.xy=rot(turn+.18*clock+.12)*q.xy;
   vec3 pt=mix(g,q,morph);
   float perspective=3.3/max(.12,3.3-pt.z);
   vec2 p=pt.xy*perspective;
   size*=clamp(perspective,.63,1.65);
   colour*=smoothstep(-.4,.55,pt.z)*.65+.69;
   float spread=morph*(1.-morph);
   p=rot(spread*(2.+3.*seed))*p;
   float wave=exp(-abs(length(p)-ripple*.72)*12.)*exp(-ripple*1.5);
   p*=1.+wave*.28;
   clip=(centre+p*unit)*2./screenSize-1.;
   colour=mix(colour,mix(vec3(.23,.82,1.),vec3(.79,.41,1.),params.z)*params.w*pulse,morph);
   colour*=fade*(mix(.92,1.02,morph)+wave*2.5)*(1.-smoothstep(.91,1.34,length(p)))*(.58+.42*smoothstep(.005,.22,length(p)));
   size*=clamp(unit/px/345.,.68,1.32);
  }
  gl_Position=vec4(clip,0.,1.);
  starSize=params.x;
  gl_PointSize=max(1.,size*px);
 }`,
 fragmentShader:`
 varying vec3 colour;
 varying float starSize;
 void main(){
   vec2 d=abs(gl_PointCoord-.5)*2.;
   float r=length(d);
   float a=1.-smoothstep(.0,1.,r);
   if(starSize>3.){
    a=exp(-r*5.)*.8+exp(-r*r*44.)+.6*exp(-min(d.x,d.y)*35.-max(d.x,d.y)*3.);
   }
   gl_FragColor=vec4(colour,a);
 }`
}));
stars.frustumCulled=false;world.add(stars);
// A second camera shares the star field's focal length, in units of the star disc.
// The transparent surfaces below are artistic guides to the particle distribution.
const optics=new T.Scene(),eye=new T.PerspectiveCamera(45,1,.025,30);
const rig=new T.Group(),paths=new T.Group(),lobes=new T.Group();
optics.add(rig);rig.add(paths,lobes);
const orbitalShader=`
 varying vec3 N,V,P;
 uniform vec3 hue;
 uniform float strength,kind,clock;
 float power(float n,float f){return pow(max(0.,n),f);}
 void main(){
  vec3 n=normalize(N),v=normalize(V);
  float c=clamp(abs(dot(n,v)),0.,1.);
  vec3 r=reflect(-v,n);
  float edge=1.-c;
  vec3 L=normalize(vec3(-.74,.67,.18));
  float a=dot(n,L),b=dot(n,normalize(vec3(.88,-.44,.21)));
  vec3 col;
  if(kind<1.5){
   float rings=sin(P.z*102.+P.x*13.-clock*.61);
   col=hue*(.06+.21*power(edge,1.6)+.56*power(edge,5.)+.14*power(rings,12.)*edge);
   col+=mix(hue,vec3(1.),.48)*(.42*power(a,16.)+.21*power(b,9.));
   col+=vec3(.75,.92,1.)*power(dot(r,normalize(vec3(-.71,.72,.28))),19.)*.53;
  }else{
   col=hue*(.08+.75*power(a,1.5)+.88*power(edge,2.));
   col+=vec3(.96,1.,1.)*(.88*power(dot(r,normalize(vec3(-.52,.66,.55))),18.)+.36*power(edge,5.));
  }
  gl_FragColor=vec4(col,strength);
 }`;
function material(kind,tint){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{kind:{value:kind},strength:{value:0},clock:uniforms.clock,hue:{value:new T.Vector3(...tint)}},
  vertexShader:`varying vec3 N,V,P;
  void main(){
   vec4 pt=modelViewMatrix*vec4(position,1.);
   V=-pt.xyz;N=normalMatrix*normal;P=position;
   gl_Position=projectionMatrix*pt;
  }`,fragmentShader:orbitalShader});
}
// One continuous skin. The point of contact travels faster than the markings.
// Coordinates along the centre line run from the swallowed tail to the nape.
const serpent=new T.Group();
optics.add(serpent);
const motionUniforms={
 screen:uniforms.screenSize,time:uniforms.clock,
 radii:{value:new T.Vector2()},origin:{value:new T.Vector2()},
 head:{value:0},feed:{value:0},gape:{value:0},strength:{value:1},tip:{value:0}
};
const snakeVertex=`
uniform vec2 screen,radii,origin;
uniform float head,feed,gape,time,tip;
attribute float part;
varying vec3 coords,normalV;
varying vec2 tile;
varying float tag;
void main(){
 float s=position.x;
 float a=s+head;
 float neck=smoothstep(-.6,-.32,s);
 float tail=1.-smoothstep(-6.12,-5.35,s);
 float trunk=(1.-neck)*(1.-tail);
 float beat=feed*5.5+time*.45;
 float wave=sin(4.*a+beat)*.021+sin(7.*a+beat*.63)*.009;
 float swallowed=exp(-pow(abs(fract(-s*.62-beat*.15915)-.5)*12.,2.));
 float throat=exp(-pow(abs(s+.48+fract(beat*.15915)*.58)*8.,2.));
 float pulse=1.+trunk*(swallowed*.21+.056*cos(6.*a+beat))+.27*throat;
 float bite=smoothstep(-.24,-.013,s);
 float side=position.y*pulse;
 if(part==2.||part==10.)side+=(.031-gape*.039)*bite;
 if(part==1.||part==7.||part==8.||part==9.||part==11.)side+=(gape*.012-.004)*bite;
 float z=position.z*pulse;
 // Keep both jaw tips together on the same moving centre line.
 float w=wave*trunk+.013*sin(2.*a+time*.64);
 vec2 radial=vec2(sin(a),cos(a));
 vec2 tangent=vec2(radial.y,-radial.x);
 float b=min(radii.x,radii.y);
 float lift=.047*sin(3.*a+time*.45)+tip*cos(a)+z;
 vec2 xy=origin+radial*((1.+w)*radii+b*side)*(1.+.105*lift);
 vec3 N=normalize(normal);
 normalV=vec3(tangent*N.x+radial*N.y,N.z);
 coords=vec3(s,side,z);
 tag=part;
 tile=uv;
 gl_Position=vec4(xy*2./screen-1.,-.5*lift,1.);
}`;
const snakeFragment=`
uniform float head,feed,time,strength;
varying vec3 coords,normalV;
varying vec2 tile;
varying float tag;
float sq(float a){return a*a;}
float crisp(float a,float b){return smoothstep(b-.045,b+.045,a);}
void main(){
 vec3 n=normalize(normalV);
 float s=coords.x;
 float a=s+head;
 float v=max(0.,n.z);
 float along=s+feed;
 vec3 light=normalize(vec3(-.44,.78,.68));
 float shine=dot(n,light);
 float edge=pow(1.-v,2.);
 vec3 cyan=vec3(.25,.88,1.),purple=vec3(.65,.49,1.);
 vec3 tint=mix(cyan,purple,.49+.49*sin(2.*a+.54));
 vec3 gold=vec3(1.,.707,.315);
 float flake=0.,trench=0.,metal=0.;
 float scale=1.;
 float back=0.;
 if(tag<.5){
  float side=tile.y*18.;
  float row=floor(side+.5);
  float y=side-row;
  float col=along*20.4+.5*mod(row,2.);
  float q=fract(col+.91*y*y);
  float shade=.5+.5*sin(18.*floor(col+.91*y*y)+row*33.23);
  float detail=1.-smoothstep(.26,.95,fwidth(side)+fwidth(col));
  float seam=1.-smoothstep(.015,.119,q);
  float ridge=exp(-sq((q-.145)*10.));
  flake=(ridge*.56+(.94-q)*.36+.16*shade)*detail;
  trench=(.68*seam+.29*smoothstep(.35,.52,abs(y)))*detail;
  float x=abs(fract(along*2.83+.12)-.5)*2.;
  float band=x+abs(cos(tile.y*6.2831853+.12))*.97;
  metal=(1.-smoothstep(.024,.105,abs(band-.683)))*.85;
  metal+=.67*(1.-smoothstep(.0,.09,abs(band-.19)));
  float ventral=smoothstep(.48,.97,-sin(tile.y*6.2831853));
  back=ventral;
  scale=.81+.26*crisp(band,.72)+shade*.19*detail;
  // A distinct gold stripe runs into the jaws with each bite.
  float tip=1.-smoothstep(-6.16,-5.5,s);
  metal+=tip*(.2+.76*crisp(sin(along*41.),.23));
  scale*=1.-.56*(1.-smoothstep(-6.33,-6.18,s));
 }else if(tag<2.5){
  float row=tile.y*9.;
  float dy=fract(row+.5)-.5;
  float q=fract((s+.37)*14.+.5*mod(floor(row+.5),2.)+dy*dy*.64);
  trench=(1.-smoothstep(.014,.072,q))*.51;
  flake=.12+.26*exp(-sq((q-.11)*12.));
  back=tag>1.5?.6:.05;
  metal=tag>1.5?.48:.12;
 }
 vec3 base=mix(vec3(.043,.098,.23),tint,.28+.14*shine+.14*back);
 tint=mix(tint,gold,clamp(metal,0.,1.));
 base=mix(base,gold*.8,clamp(metal,0.,1.));
 float key=max(0.,shine);
 float reflec=pow(max(0.,dot(n,normalize(vec3(-.23,.43,.88)))),16.);
 float strip=exp(-sq((v-.78)*9.));
 vec3 c=base*(.35+.87*key+flake+back*.19)*scale;
 c+=tint*(.16*strip+.36*reflec+.14*flake+.21*edge);
 c+=vec3(.88,.94,1.)*(.48*reflec*flake+.18*strip*flake+.21*pow(key,15.));
 c*=1.-trench;
 c+=tint*edge*(.64+.18*sin(a*3.));
 c+=vec3(.5,.72,1.)*pow(1.-v,5.)*.59;
 if(tag==3.)c=vec3(.075,.026,.049);
 if(tag==4.||tag==8.)c=vec3(.011,.015,.034);
 if(tag==5.)c=vec3(1.,.45,.03)*(.92+.5*key)+vec3(.11,.26,.06)*v;
 if(tag==6.)c=vec3(.012,.012,.021);
 if(tag==7.||tag==10.)c=vec3(1.,.83,.54)*(.67+.53*key)+.2*v;
 if(tag==9.)c=gold*(.6+.56*v+.18*key);
 if(tag==11.)c=vec3(1.,1.,.94);
 gl_FragColor=vec4(c,strength);
}`;
// Build smooth, closed transverse sections from a profile of jaw and body landmarks.
const skin=new T.ShaderMaterial({uniforms:motionUniforms,vertexShader:snakeVertex,fragmentShader:snakeFragment,
 side:T.FrontSide,transparent:true,depthTest:true,depthWrite:true});
const positions=[],indices=[],maps=[],parts=[];
function tube(tag,n,m,point){
 const offset=positions.length/3;
 for(let i=0;i<=n;i++){
  const u=i/n;
  for(let j=0;j<=m;j++){
   const v=j/m;
   positions.push(...point(u,Math.sin(tau*v),Math.cos(tau*v)));
   parts.push(tag);maps.push(u,v);
   if(i<n&&j<m){
    const k=offset+i*(m+1)+j;
    indices.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2);
   }
  }
 }
}
tube(0,480,40,(u,sn,cs)=>{
 const s=-tau-.204+(tau-.084)*u;
 const r=.019+.04*ease(-tau-.17,-tau+.83,s)+.009*Math.sin(Math.PI*u)**2-.01*ease(-1.28,-.37,s);
 return [s,r*sn,r*cs-.016*(1-ease(-6.36,-6.01,s))];
});
function section(tag,points,n=48,m=28){
 const spline=new T.CatmullRomCurve3(points.map(([a,b,c])=>new T.Vector3(a,b,c)),false,'catmullrom',.41);
 const face=new T.CatmullRomCurve3(points.map(([a,b,c,d,e])=>new T.Vector3(a,d,e)),false,'catmullrom',.41);
 tube(tag,n,m,(u,sn,cs)=>{
  const p=spline.getPoint(u),q=face.getPoint(u);
  return [p.x,p.y+sn*p.z,q.y+cs*q.z];
 });
}
// s, radial centre, half-height, distance towards viewer, half-width
section(3,[[-.325,0,.02,0,.022],[-.233,0,.066,.008,.062],[-.167,-.02,.048,.001,.058],[-.105,-.018,.024,-.014,.012],[-.098,-.02,.001,-.019,.001]]);
section(1,[[-.40,.003,.002,0,.002],[-.339,.006,.049,0,.052],[-.294,.018,.068,0,.073],[-.239,.032,.079,0,.09],[-.18,.048,.071,.005,.089],[-.108,.056,.057,.005,.08],[-.052,.054,.043,.004,.061],[.018,.055,.035,0,.045],[.046,.05,.027,0,.036],[.054,.045,.001,0,.001]],88,44);
section(2,[[-.316,-.017,.006,0,.014],[-.268,-.038,.038,0,.068],[-.208,-.049,.043,0,.074],[-.159,-.057,.032,0,.073],[-.103,-.063,.022,0,.055],[-.025,-.059,.017,0,.043],[.013,-.051,.015,0,.028],[.023,-.046,.001,0,.001]]);
section(9,[[-.269,-.018,.001,.071,.001],[-.184,-.008,.005,.081,.007],[-.117,.009,.005,.065,.005],[-.055,.019,.005,.046,.005],[.027,.024,.005,.031,.008],[.05,.033,.002,.02,.005]]);
section(7,[[-.073,.024,.001,.049,.001],[-.062,.006,.024,.051,.008],[-.051,-.004,.036,.052,.006],[-.045,.005,.017,.05,.003]],24,12);
section(7,[[-.007,.028,.001,.039,.001],[.002,.01,.02,.038,.008],[.011,.001,.03,.037,.007],[.018,.02,.005,.034,.003]],24,12);
section(10,[[-.077,-.056,.002,.036,.003],[-.064,-.04,.018,.038,.006],[-.056,-.045,.004,.035,.002]],16,10);
function oval(tag,x,y,z,l,h,d){
 tube(tag,22,22,(u,sn,cs)=>[x-l*Math.cos(u*Math.PI),y+Math.sin(u*Math.PI)*h*sn,z+Math.sin(u*Math.PI)*d*cs]);
}
oval(4,-.131,.063,.084,.046,.039,.017);
oval(5,-.127,.063,.094,.028,.027,.015);
oval(6,-.124,.062,.107,.007,.023,.004);
oval(11,-.137,.077,.11,.008,.007,.004);
oval(8,.017,.059,.044,.011,.007,.005);
section(9,[[-.265,.052,.001,.08,.001],[-.187,.087,.005,.084,.007],[-.142,.102,.007,.075,.008],[-.103,.098,.007,.069,.007],[-.073,.084,.002,.055,.004]]);
const geo=new T.BufferGeometry();
geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
geo.setAttribute('part',new T.Float32BufferAttribute(parts,1));
geo.setAttribute('uv',new T.Float32BufferAttribute(maps,2));
geo.setIndex(indices);geo.computeVertexNormals();
const snake=new T.Mesh(geo,skin);
snake.frustumCulled=false;serpent.add(snake);
function goAround(w,h,p,t,yaw,lean){
 const f=swallow(w,h,p,t,yaw);
 serpent.visible=f.visible;
 if(!serpent.visible)return;
 motionUniforms.radii.value.set(f.rx,f.ry);
 motionUniforms.origin.value.set(.5*w,.5*h);
 motionUniforms.head.value=f.head;
 motionUniforms.feed.value=f.feed;
 motionUniforms.gape.value=f.gape;
 motionUniforms.tip.value=lean*.42;
 motionUniforms.strength.value=f.opacity;
}

// Four angular lobes. Colour distinguishes the two signs of the d_xy amplitude.
const lobeGlass=[material(1,[.12,.78,1.]),material(1,[.72,.32,1.])];
const lobeGeo=new T.SphereGeometry(1,80,64),verts=lobeGeo.attributes.position;
for(let j=0;j<verts.count;j++){
 const a=verts.getY(j),w=.232*(1.+.43*a);
 verts.setXYZ(j,verts.getX(j)*w,(1.+a)*.396,verts.getZ(j)*w*.91);
}
lobeGeo.computeVertexNormals();lobeGeo.computeBoundingSphere();
for(let i=0;i<4;i++){
 const node=new T.Mesh(lobeGeo,lobeGlass[1-i%2]);
 node.rotation.z=i*Math.PI/2-Math.PI/4;lobes.add(node);
}
const beads=new T.SphereGeometry(1,40,28);
const tracks=[[.26,.34,1.15,[.38,.82,1.]],[-.48,.49,.986,[.79,.51,1.]], [1.25,.38,.91,[.55,.66,1.]]].map(([roll,minor,radius,tint],i)=>{
 const pivot=new T.Group(),track=new T.Group();paths.add(pivot);pivot.add(track);
 const line=new T.BufferGeometry(),points=[];
 for(let j=0;j<512;j++)points.push(Math.cos(tau*j/512),Math.sin(tau*j/512),0);
 line.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const wire=new T.LineLoop(line,new T.ShaderMaterial({
  uniforms:{amp:{value:0},phase:{value:0},hue:{value:new T.Vector3(...tint)}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 local; varying float z;
   void main(){local=position;vec4 p=modelViewMatrix*vec4(position,1.);z=p.z+3.3;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 local;varying float z;uniform float amp,phase;uniform vec3 hue;
   void main(){
    float tail=mod(phase-atan(local.y,local.x)+31.415926,6.283185);
    gl_FragColor=vec4(hue,amp*(.13+smoothstep(-.7,.75,z)*.54+exp(-tail*2.)*.99));
   }`
 }));
 track.add(wire);
 const bead=new T.Mesh(beads,material(2,tint));track.add(bead);
 const light=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
  uniforms:{hue:{value:new T.Vector3(...tint)},amp:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 st;void main(){st=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*.24;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 st;uniform vec3 hue;uniform float amp;
   void main(){gl_FragColor=vec4(hue,amp*exp(-length(st)*8.));}`
 }));track.add(light);
 return {i,roll,minor,radius,pivot,track,bead,wire,light};
});
renderer.autoClear=false;
function renderOptics(){
 const a=uniforms.fade.value, mix=uniforms.morph.value;
 if(a<.001)return;
 const w=uniforms.screenSize.value.x,h=uniforms.screenSize.value.y,u=uniforms.unit.value;
 const travel=uniforms.travel.value, t=uniforms.clock.value, yaw=uniforms.turn.value;
 eye.position.z=3.3;
 eye.aspect=w/h;eye.fov=2*Math.atan(h/(6.6*u))*180/Math.PI;
 eye.setViewOffset(w,h,w*.5-uniforms.centre.value.x,uniforms.centre.value.y-h*.5,w,h);
 goAround(w,h,travel,t,yaw-motion.turn,uniforms.lean.value);
 lobes.visible=mix>.2;
 lobes.rotation.set(0,-(.38*Math.sin(t*.52)+.22+uniforms.lean.value),yaw+.18*t+.12,'ZYX');
 for(const mat of lobeGlass)mat.uniforms.strength.value=a*ease(.2,.96,mix)*.89;
 const pathFade=a*ease(.42,.99,mix)*.93;
 paths.visible=pathFade>.001;
 for(const {i,roll,minor,radius,pivot,track,bead,wire,light} of tracks){
  const phase=t*(.24+i*.048)+[.29,3.52,1.17][i]+yaw*1.3;
  const amp=pathFade*(i===2?.14+.72*mix:1.);
  pivot.rotation.z=roll+yaw*.45+.14*Math.sin(t*.19+i)+mix*(i===0?.28:-.18);
  track.rotation.x=Math.acos(minor)+uniforms.lean.value*.66+.08*Math.sin(t*.24+i);
  track.scale.setScalar(radius*(1.-mix*.17));
  wire.material.uniforms.phase.value=phase;wire.material.uniforms.amp.value=amp;
  bead.position.set(Math.cos(phase),Math.sin(phase),0);
  light.position.copy(bead.position);
  const near=.67+.33*bead.position.y;
  bead.scale.setScalar(i===0?.018:.013);
  bead.material.uniforms.strength.value=amp*near*1.46;
  light.material.uniforms.amp.value=amp*near*.91;
 }
 renderer.render(optics,eye);
}

let motion=journey(0);
let dirty=true,layout=true,dragging=false,last=0,age=0,burst=-8,angle=0,target=0,tilt=0,tx=0,ty=0,x=0,y=0,m=0,focus=0,lastState='',sx,sy,ox,oy,home;
function resize(){
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,mobile.matches?1.75:1.55,Math.sqrt(2800000/(w*h)));
 renderer.setPixelRatio(d);renderer.setSize(w,h,false);
 uniforms.screenSize.value.set(w*d,h*d);uniforms.px.value=d;dirty=layout=true
}
function arrange(){
 const box=pad.getBoundingClientRect(),w=innerWidth,h=innerHeight,d=uniforms.px.value;
 home=mobile.matches;
 let cx=box.left+box.width*.48,cy=box.top+box.height*.50;
 let fade=1;
 if(home){fade=mode>=2?.065:.94;cx=w*.5}
 // One reversible scrub from a rotating galaxy to the orbital cloud.
 m=progress(h);motion=journey(m);
 uniforms.travel.value=m;uniforms.dive.value=motion.fly;
 const area=$('#research').getBoundingClientRect();
 const blend=Math.max(0,Math.min(1,(h-area.top)/(.58*h),area.bottom/(.52*h)));
 const center=area.bottom>h;
 if(center){cx=w*.5;cy=h*(.5+.032*Math.sin(6.28*m))}
 uniforms.fade.value=fade*(1-blend);
 uniforms.centre.value.set(cx*d,(h-cy)*d);
 uniforms.unit.value=d*(center?heroSize(w,h)*motion.zoom:Math.min(box.width*.456,h*.424));
 layout=false
}
addEventListener('resize',resize);
const layoutObserver=new ResizeObserver(()=>{layout=dirty=true});
for(const el of [$('.hello'),$('.story'),$('#research')])layoutObserver.observe(el);
addEventListener('scroll',()=>{layout=dirty=true},{passive:true});
pad.addEventListener('pointerdown',e=>{
 dragging=true;sx=e.clientX;sy=e.clientY;ox=target;oy=tilt;pad.setPointerCapture(e.pointerId)
});
addEventListener('pointermove',e=>{
 tx=e.clientX/innerWidth-.5;ty=.5-e.clientY/innerHeight;
 if(!dragging)return;
 target=ox+(e.clientX-sx)*.009;tilt=Math.max(-.28,Math.min(.32,oy+(e.clientY-sy)*.0035));dirty=true
},{passive:true});
pad.addEventListener('pointerup',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)<6&&!paused)burst=age});
pad.addEventListener('lostpointercapture',()=>dragging=false);
pad.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){target+=e.key==='ArrowLeft'?-.3:.3;dirty=true;e.preventDefault()}});
function frame(now){
 requestAnimationFrame(frame);if(document.hidden||substitute||root.classList.contains('static'))return;
 const key=[mode,paused,lang].join('/');
 if(key!==lastState){lastState=key;dirty=layout=true}
 if(!dirty&&(paused||uniforms.fade.value<.001||now-last<(home?30:14)))return;
 const dt=Math.min(.066,(now-last)*.001);last=now;dirty=false;
 if(layout)arrange();
 if(!paused)age+=dt;
 const smooth=paused||reduced.matches?1:1-Math.exp(-dt*7);
 if(!paused&&!reduced.matches){x+=(tx-x)*smooth;y+=(ty-y)*smooth}
 angle+=(target-angle)*smooth;
 
 focus+=((mode===1?.2:mode===2?-.38:mode===3?.53:0)-focus)*smooth;

 uniforms.pan.value.set(x,y);
 uniforms.clock.value=age;
 uniforms.turn.value=angle+x*.35+focus*.47+motion.turn;
 uniforms.lean.value=tilt+y*.21;
 uniforms.focus.value=focus;
 uniforms.warp.value=0;
 uniforms.ripple.value=age-burst;
 uniforms.morph.value=motion.blend;
 if(!reduced.matches && !root.classList.contains('reading')){
  const v=uniforms.unit.value*.045;
  uniforms.centre.value.set(innerWidth*uniforms.px.value*.5+x*v,innerHeight*uniforms.px.value*(.5-.032*Math.sin(6.28*m))+y*v);
 }
 renderer.clear();
 renderer.render(world,camera);renderOptics();
}
resize();frame(0);
})();
