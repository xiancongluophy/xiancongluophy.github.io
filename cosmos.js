// Two views of the same point field. The transition and light trails are illustrative.
(()=>{
const T=window.THREE, surface=$('#space'), pad=$('.model');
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
  const p=progress(h),m=p*p*(3-2*p),turn=yaw+elapsed*.123;
  const center=area.bottom>h;
  const size=center?heroSize(w,h):Math.min(box.width*.46,box.height*.51);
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
function progress(h){
 return Math.max(0,Math.min(1,scrollY/(h*.53)))
}
function heroSize(w,h){
 return Math.min(h*.68,Math.max(w*.46,Math.min(w*.78,h*.57)))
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
for(const [k,v] of Object.entries({noiseMap:tex,screenSize:new T.Vector2,centre:new T.Vector2,unit:1,px:1,fade:1,clock:0,turn:0,lean:0,morph:0,ripple:20,focus:0,pan:new T.Vector2,warp:0}))uniforms[k]={value:v};
const common=`
 uniform sampler2D noiseMap;
 uniform vec2 screenSize, centre, pan;
 uniform float unit,px,clock,turn,lean,morph,ripple,fade,focus,warp;
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 float roll(){return .415 + lean*.35 + .044*sin(clock*.19)+focus*.09;}
 float tilt(){return clamp(.508+lean+.04*sin(clock*.22)+focus*.13,.19,.94);}
 float spin(){return turn+.083*clock;}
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
// Thin luminous paths and moving phase markers in three different planes.
vec3 orbit(vec2 p,float angle,float r,float minor,float phase,vec3 tint){
 vec2 q=rot(-angle)*p;
 q.y/=minor;
 float d=abs(length(q)-r)*mix(minor,1.,abs(q.x)/r);
 vec2 head=r*vec2(cos(phase),sin(phase));
 vec2 delta=q-head;delta.y*=minor;
 float t=length(delta);
 float arc=mod(phase-atan(q.y,q.x)+12.56637,6.283185);
 float trail=exp(-arc*1.84);
 float w=max(1./unit,.0018);
 float line=(1.-smoothstep(.0,w*1.3,d))*(.38+trail*1.65);
 float shine=.15*exp(-d*73.)*(.38+3.*trail);
 float glint=.9*exp(-t*47.)+1.3*exp(-t*t*5000.);
 return tint*(line+shine+glint)+vec3(1.)*(1.-smoothstep(.007,.014,t));
}
void main(){
 vec2 frag=gl_FragCoord.xy;
 vec2 p=(frag-centre)/unit;
 float radius=length(p);
 vec2 uv=frag/screenSize;
 vec2 neb=frag/screenSize.y + pan*.013+vec2(.003*clock,0.);
 float veil=clouds(neb*2.8+32.);
 vec3 dark=vec3(.012,.019,.052)+vec3(.026,.031,.069)*veil;
 dark+=vec3(.048,.038,.17)*exp(-radius*radius*.76)*fade;
 dark+=vec3(.067,.034,.145)*pow(max(veil-.38,0.)*2.3,2.)*(.32+.68*uv.x);
 dark+=vec3(.015,.043,.092)*exp(-length(uv-vec2(.21,1.15))*2.7);
 if(radius>2.15||fade<.02){gl_FragColor=vec4(dark,1.);return;}
 vec2 xy=rot(-roll())*p;
 vec2 disc=vec2(xy.x,xy.y/tilt());
 vec3 color=vec3(.0);
 if(length(disc)<1.33&&morph<.999)color+=spiral(rot(-spin())*disc)*(1.-morph);
 color+=vec3(.115,.139,.39)*exp(-dot(disc,disc)*1.77)*(1.-morph);
 color+=vec3(.28,.13,.31)*exp(-radius*radius*5.)*(1.-morph);
 if(morph>.001){
  // Project the signed lobes along the viewing direction to colour their diffuse glow.
  vec2 q=(rot(-turn-.18*clock-.12)*p)/vec2(1.+warp,.96-warp*.65);
  float k=.38*sin(clock*.52)+.22+lean;
  float a=q.x*q.y;
  float shape=pow(abs(a*cos(k)),2.)+pow(abs(q.y*sin(k)),2.)*.045;
  float density=shape*exp(-length(q)*10.)*1450.;
  color+=mix(vec3(.08,.47,1.),vec3(.58,.14,1.),smoothstep(-.043,.043,a))*density*morph;
  color+=vec3(.36,.55,1.)*exp(-radius*radius*88.)*morph;
 }
 color+=vec3(1.,.68,.5)*exp(-radius*radius*188.)*(1.-morph);
 float crosslight=exp(-abs(p.y)*290.-abs(p.x)*7.)+.52*exp(-abs(p.x)*430.-abs(p.y)*19.);
 color+=vec3(.79,.73,.87)*crosslight;
 color=vec3(1.)-exp(-color*1.11);
 if(radius<1.55){
  float amp=.06*sin(clock*.28)+turn*.28;
  float pathRadius=1.-.18*morph;
  color+=orbit(p,-.69+amp,pathRadius*.93,.398+.06*sin(clock*.22),.57*clock+.44,vec3(.42,.76,1.));
  color+=orbit(p,1.32+amp,pathRadius*.86,.345+.07*cos(clock*.17),.49*clock+2.14,vec3(.76,.52,1.));
  color+=orbit(p,.42+amp,pathRadius*1.12,.499,.39*clock+3.55,vec3(.41,.58,.97))*.68;
  float wave=exp(-abs(radius-ripple*.72)*59.)*exp(-ripple*1.55);
  color+=vec3(.29,.64,.98)*wave;
 }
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
   vec2 coord=position.xy+vec2(.0021,.00096)*clock*(.16+position.z)+pan*.013*position.z;
   clip=fract(coord)*2.-1.;
   if(size>4.)colour*=1.9;
   if(screenSize.x<screenSize.y)colour*=.43+.44*(1.-smoothstep(.9,1.45,length((coord*screenSize-centre)/unit)));
  }else{
   vec3 g=position;
   g.xy=rot(spin())*g.xy;
   g.y=g.y*tilt()+g.z*sqrt(1.-tilt()*tilt());
   g.xy=rot(roll())*g.xy;
   vec3 q=orbital;
   q.xz=rot(.38*sin(clock*.52)+.22+lean)*q.xz;
   q.xy*=vec2(1.+warp,.96-warp*.65);
   q.xy=rot(turn+.18*clock+.12)*q.xy;
   vec2 p=mix(g.xy,q.xy,morph);
   float spread=morph*(1.-morph);
   p=rot(spread*(2.+3.*seed))*p;
   float wave=exp(-abs(length(p)-ripple*.72)*12.)*exp(-ripple*1.5);
   p*=1.+wave*.28;
   clip=(centre+p*unit)*2./screenSize-1.;
   colour=mix(colour,mix(vec3(.36,.78,1.),vec3(.84,.4,1.),params.z)*params.w*pulse,morph);
   colour*=fade*(mix(.74,1.22,morph)+wave*2.5)*(1.-smoothstep(.91,1.34,length(p)))*(.58+.42*smoothstep(.005,.22,length(p)));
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
 m=progress(h);
 const area=$('#research').getBoundingClientRect();
 const blend=Math.max(0,Math.min(1,(h-area.top)/(.58*h),area.bottom/(.52*h)));
 const center=area.bottom>h;
 if(center){cx=w*.5;cy=h*.5}
 uniforms.fade.value=fade*(1-blend);
 uniforms.centre.value.set(cx*d,(h-cy)*d);
 uniforms.unit.value=d*(center?heroSize(w,h):Math.min(box.width*.456,h*.424));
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
 if(!dirty&&(paused||now-last<(home?32:22)))return;
 const dt=Math.min(.066,(now-last)*.001);last=now;dirty=false;
 if(layout)arrange();
 if(!paused)age+=dt;
 const smooth=paused?1:1-Math.exp(-dt*7);
 if(!paused){x+=(tx-x)*smooth;y+=(ty-y)*smooth}
 angle+=(target-angle)*smooth;
 
 focus+=((mode===1?.2:mode===2?-.38:mode===3?.53:0)-focus)*smooth;

 uniforms.pan.value.set(x,y);
 uniforms.clock.value=age;
 uniforms.turn.value=angle+x*.19+focus*.47;
 uniforms.lean.value=tilt+y*.13;
 uniforms.focus.value=focus;
 uniforms.warp.value=0;
 uniforms.ripple.value=age-burst;
 uniforms.morph.value=m*m*(3-2*m);
 renderer.render(world,camera);
}
resize();frame(0);
})();
