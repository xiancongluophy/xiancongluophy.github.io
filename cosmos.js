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
function narrative(){
 const h=innerHeight,p=progress(h),calm=reduced.matches||root.classList.contains("static");
 const exit=calm?0:ease(.016,.27,p);
 bio.style.opacity=1-exit;
 bio.style.transform=calm?'none':'perspective(1050px) translate3d(0,'+(-3*exit)+'vh,'+(210*exit)+'px)';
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
  if(m<.15){
   ctx.globalAlpha=(1-fade)*(1-m/.15)*(1-ease(.28,.53,p));
   const r=size*.62,edge=ctx.createRadialGradient(0,0,0,0,0,r);
   edge.addColorStop(0,'#30326202');edge.addColorStop(.76,'#35328819');
   edge.addColorStop(.95,'#7294ff45');edge.addColorStop(1,'#97caffbf');
   ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=edge;ctx.fill();
  }
  const cos=Math.cos(turn),sin=Math.sin(turn);
  for(const [x,y,u,v,k,b] of cloud){
   const X=(1-m)*(x*cos-y*sin)+m*(u*cos-v*sin),Y=(1-m)*.51*(x*sin+y*cos)+m*(u*sin+v*cos);
   ctx.globalAlpha=(.22+.6*b)*(1-fade);ctx.fillStyle=k?'#8cbeff':'#b789ff';
   ctx.fillRect(size*X,size*Y,.63+b,.63+b)
  }
  ctx.globalAlpha=1-fade;
  const glow=ctx.createRadialGradient(0,0,0,0,0,size*.47);glow.addColorStop(0,m<.5?'#ffe9e0':'#7fa3f3');glow.addColorStop(.3,'#887bfb65');glow.addColorStop(1,'#705fed00');
  ctx.fillStyle=glow;ctx.fillRect(-size,-size,2*size,2*size);
  for(let i=0;i<3;i++){
   ctx.rotate(Math.PI/3);ctx.strokeStyle='#a7a5ff90';ctx.beginPath();ctx.ellipse(0,0,.94*size,.36*size,0,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle='#effaff';ctx.beginPath();ctx.arc(.94*size*Math.cos(3*turn+i),.36*size*Math.sin(3*turn+i),3,0,Math.PI*2);ctx.fill()
  }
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
 float sphere=.61+.056*sin(travel*3.14);
 sphere/=sqrt(1.-sphere*sphere/10.89);
 float sep=radius-sphere;
 vec3 aura=mix(vec3(.09,.43,1.),vec3(.57,.23,1.),.5+.5*sin(3.*p.x+4.*p.y-.9));
 float glint=pow(abs(dot(p/(radius+.0001),vec2(-.775,.632))),12.);
 color+=aura*(.074+.43*glint)*exp(-abs(sep)*17.)*(1.-smoothstep(.25,.49,travel))*(1.-morph);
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
const rig=new T.Group(),shell=new T.Group(),paths=new T.Group(),lobes=new T.Group();
optics.add(rig);rig.add(shell,paths,lobes);
const glassShader=`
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
  vec3 blue=vec3(.12,.48,1.),violet=vec3(.59,.22,1.);
  vec3 tint=mix(blue,violet,.5+.5*sin(3.2*n.x+2.8*n.y-.9));
  vec3 col;
  if(kind<.5){
   // Grazing-angle highlights, with a faint internal spectral reflection.
   float soft=power(a,6.)+.85*power(b,12.);
   float rim=power(edge,3.);
   float shine=power(a,45.)+power(b,38.);
   float band=exp(-pow(abs(c-.24)*17.,2.));
   float bounce=exp(-pow(abs(c-.39)*23.,2.));
   col=tint*(.16*edge+rim*(.72+soft*1.62)+band*(.061+soft*.56)+bounce*.17*shine);
   col+=vec3(.56,.85,1.)*(power(edge,13.)*(.59+soft)+shine*(.24+1.3*rim));
   col+=vec3(.48,.79,1.)*power(dot(r,normalize(vec3(-.55,.52,-.65))),48.)*.38;
   col+=vec3(.3,.23,.62)*power(dot(r,normalize(vec3(.68,-.5,-.45))),64.)*.52;
   float strip=dot(r,normalize(vec3(.31,.91,.22)))-.48;
   col+=vec3(.39,.58,.94)*exp(-strip*strip*85.)*power(a,9.)*.7;
  }else if(kind<1.5){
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
  }`,fragmentShader:glassShader});
}
const cell=new T.Mesh(new T.SphereGeometry(1,160,104),material(0,[1,1,1]));
shell.add(cell);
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
function renderGlass(){
 const a=uniforms.fade.value, mix=uniforms.morph.value;
 if(a<.001)return;
 const w=uniforms.screenSize.value.x,h=uniforms.screenSize.value.y,u=uniforms.unit.value;
 const travel=uniforms.travel.value, t=uniforms.clock.value, yaw=uniforms.turn.value;
 eye.position.z=3.3;
 eye.aspect=w/h;eye.fov=2*Math.atan(h/(6.6*u))*180/Math.PI;
 eye.setViewOffset(w,h,w*.5-uniforms.centre.value.x,uniforms.centre.value.y-h*.5,w,h);
 const shellFade=(1-ease(.25,.49,travel))*(1-mix);
 const radius=.61+.056*Math.sin(travel*3.14);
 shell.scale.setScalar(radius);shell.visible=shellFade>.001;
 cell.material.uniforms.strength.value=a*shellFade;
 lobes.visible=mix>.2;
 lobes.rotation.set(0,-(.38*Math.sin(t*.52)+.22+uniforms.lean.value),yaw+.18*t+.12,'ZYX');
 for(const mat of lobeGlass)mat.uniforms.strength.value=a*ease(.2,.96,mix)*.89;
 const pathFade=a*(shellFade+ease(.42,.99,mix)*.93);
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
 renderer.render(world,camera);renderGlass();
}
resize();frame(0);
})();
