// Three visual stories. The field and the complexity trace are illustrations, not paper data.
const research=(()=>{
 const canvases=[...document.querySelectorAll('.chapter canvas')];
 const contexts=canvases.map(el=>el.getContext('2d'));
 let c,zh=false,paused=false,prev=0,force=true,fs=17;
 const visible=new Set(),time=[2.9,1.5,5.5];
 const T=2*Math.PI,{sin,cos,exp,pow}=Math;
 const ice='#7ee0ff',violet='#c59aff',peach='#ffbe7c',ink='#e9f3ff';
 const lang=(en,cn)=>zh?cn:en;
 const sat=x=>Math.min(1,Math.max(0,x));
 const ease=x=>sat(x)*sat(x)*(3-2*sat(x));
 let seed=377;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const dust=Array.from({length:850},()=>[rand(),rand(),rand(),rand()]);
 function label(str,x,y,color=ink,align='center',size=fs){
  c.font='600 '+size+'px Jakarta,"PingFang SC",sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
 }
 function dot(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill()
 }
 function bloom(x,y,r,col,alpha=1){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(.21,col+'77');g.addColorStop(1,col+'00');
  const a=c.globalAlpha;c.globalAlpha*=alpha;dot(x,y,r,g);c.globalAlpha=a
 }
 function spark(x,y,r,col){
  bloom(x,y,6*r,col,.86);dot(x,y,r,col);dot(x,y,r*.54,'#feffff')
 }
 function path(point,n,col,width=1,from=0,to=1){
  c.beginPath();
  for(let i=0;i<=n;i++){const p=point(from+i*(to-from)/n);c.lineTo(p[0],p[1])}
  c.lineWidth=width;c.strokeStyle=col;c.stroke()
 }
 function gradient(x1,y1,x2,y2,colors){
  const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 function pulse(point,u,col,size=4){
  if(u<0||u>1.115)return;
  c.save();
  for(let i=14;i>=0;i--){
   const p=u-i*.007;if(p<0||p>1)continue;
   c.globalAlpha=1-i/15;dot(...point(p),size*(1-i/15),col)
  }
  if(u<=1)spark(...point(u),size,col);c.restore()
 }
 // Project rings from tilted planes. Draw the far semicircles behind the sphere.
 function orb(x,y,r,col,t){
  bloom(x,y,r*3,col,.38);
  const drawArc=(i,near)=>{
   const ang=i*1.047+.29*t,tilt=.4+.2*sin(.65*t+i);
   const point=u=>{
    const phi=(u+(near?0:1))*Math.PI;
    const k=1/(1-.19*sin(phi));
    const dx=r*k*cos(phi)*1.15,dy=r*k*sin(phi)*tilt;
    return [x+dx*cos(ang)-dy*sin(ang),y+dx*sin(ang)+dy*cos(ang)]
   };
   path(point,70,near?col+'dc':col+'5a',near?1.55:1.05);
   const p=(t*.44+i*.48)%2;
   if((p<1)===near)spark(...point(p%1),near?2.6:1.35,col);
  };
  for(let i=0;i<3;i++)drawArc(i,false);
  const sphere=c.createRadialGradient(x-r*.19,y-r*.24,r*.01,x,y,r*.83);
  for(const [at,colour] of [[0,'#f5fcff'],[.09,col],[.3,col+'a6'],[.73,'#0b1345'],[.92,col+'96'],[1,'#d7f6ff']])sphere.addColorStop(at,colour);
  dot(x,y,.83*r,sphere);
  for(let i=0;i<3;i++)drawArc(i,true);
 }
 function memory(t){
  const u=t%8/8,active=ease((u-.12)*6)*(1-ease((u-.71)*5)),echo=ease((u-.69)*7)*(1-ease((u-.92)*13));
  const ray=v=>[82+476*v,123];
  const detour=(v,offset=0)=>[82+476*v+offset*33*sin(v*T),123+(177+offset*40)*Math.pow(sin(Math.PI*v),1.4)];
  const beam=gradient(82,0,558,0,[ice,violet,'#986eff',violet,ice]);
  bloom(320,291,145,violet,.13+.18*active);
  c.setLineDash([4,8]);path(ray,2,'#94cdff80',1.8);c.setLineDash([]);
  for(let k=-10;k<=10;k++){
   path(v=>detour(v,k*.093+.15*sin(2*t+v*9+k*.3)),96,k===0?'#cbd5ff77':'#9899ff29',1.3)
  }
  path(v=>detour(v),110,beam,2);
  for(const [a,b,d,f] of dust.slice(0,550)){
   const v=(a+.054*t)%1;
   const [x,y]=detour(v,(b-.5)*2.33+.3*sin(t*1.25+f*T));
   c.globalAlpha=.32+.55*d;dot(x,y,1.6*d+.45,b>.45?violet:ice)
  }
  c.globalAlpha=1;
  for(let i=0;i<6;i++){
   c.beginPath();c.ellipse(320,295,103-i*7,23+i*5,.32*sin(i*.6+t*.5),0,T);
   c.strokeStyle='#ba87ff55';c.lineWidth=1.1;c.stroke()
  }
  // The system's direct path ends at the reset. The environmental path stays intact.
  if(u<.33)pulse(v=>ray(v*.49),u*3,ice,4.4);
  pulse(v=>detour(v),u*1.31,violet,6.5);
  orb(82,123,33,ice,t);
  orb(558,123,30+echo*12,echo>.3?violet:'#8cbdf7',t+1);
  const tone=1-ease(Math.abs(u-.335)*8);
  bloom(320,123,43,peach,.12+.62*tone);
  for(const x of [314,326])path(v=>[x,108+30*v],2,peach,3);
  label(lang('Past','过去'),82,54,ice);
  label(lang('Reset','重置'),320,77,peach);
  label(lang('Future','未来'),558,54,ice);
  label(lang('Environment','环境'),320,393,violet);
  for(let i=0;i<3;i++){
   const q=(u*3+i/3)%1;
   c.globalAlpha=active*(1-q);c.beginPath();c.ellipse(320,294,90*q,53*q,0,0,T);c.lineWidth=2;c.strokeStyle=violet;c.stroke()
  }
  c.globalAlpha=1
 }
 // Damped field with a reproducible sequence of random environmental kicks.
 const kicks=dust.slice(0,25).map(([r,b,d],i)=>({x:.34+.63*(i+r)/25,sign:b>.5?1:-1,phase:d*T}));
 function inflation(t){
  const base=205,phase=t*1.52;
  function noise(u){
   let n=0;
   for(const k of kicks){
    const v=(u-k.x)*120;
    if(Math.abs(v)<4)n+=k.sign*(.54+.46*sin(t*3+k.phase))*exp(-v*v*.43)*sin(v+1.3)*27
   }
   return n
  }
  const profile=Array.from({length:361},(_,i)=>noise(i/360));
  const amplitude=u=>107*exp(-2.8*u);
  function wave(u,z=0){
   const x=26+588*u;
   const a=amplitude(u);
   const pitch=.47+.12*sin(t*.42),scale=1/(1-z*.049);
   const height=(a*sin(u*25-phase+z*1.14)+profile[Math.round(u*360)]*(1-Math.abs(z)*.64))*(1-.22*z*z);
   return [320+(x-320+z*(9+6*sin(t*.53)))*scale,base+scale*(z*121*sin(pitch)+height*cos(pitch))]
  }
  const ribbon=gradient(22,0,620,0,['#70e3ff00',ice,'#879aff',violet,peach,'#ffc08855']);
  bloom(171,206,161,'#5488ff',.22);bloom(476,208,152,'#b987ff',.16);
  // Flow lines form a moving surface; the field amplitude decreases to the right.
  for(let i=-17;i<=17;i++){
   const z=i/17;
   c.globalAlpha=i===0?1:.12+.23*(1-Math.abs(z));
   path(u=>wave(u,z),360,ribbon,i===0?3.3:1.14)
  }
  for(let i=0;i<47;i++){
   const u=(i/47+t*.012)%1;
   c.globalAlpha=.22*sin(u*T*.5);path(z=>wave(u,z*2-1),21,ribbon,.95)
  }
  c.globalAlpha=1;
  for(let j of [-1,1]){
   c.setLineDash([3,7]);path(u=>[26+588*u,base+j*amplitude(u)],95,'#84eaff77',1.4,0,.56);c.setLineDash([])
  }
  for(const [a,b,d,f] of dust.slice(0,300)){
   const v=(d+t*(.09+f*.061))%1;
   const u=.05+a*.46,sign=b<.5?-1:1;
   const [x,y]=wave(u,sign*.48);
   c.globalAlpha=(1-v)*.8;
   dot(x+29*v*sin(f*T+t),y+sign*(42+f*84)*v,1.7*f+.3,ice)
  }
  c.globalAlpha=1;
  for(const k of kicks.slice(7)){
   const v=(t*.62+k.phase)%1;
   const [x,y]=wave(k.x);
   const incoming=q=>[x+(1-q)*22*sin(k.phase),y+(1-q)*k.sign*95];
   c.globalAlpha=.22+.65*v;path(incoming,2,peach+'aa',1.1,Math.max(0,v-.16),v);
   spark(...incoming(v),1.35+v*1.5,peach)
  }
  c.globalAlpha=1;
  path(u=>wave(u),360,ribbon,2.5);
  label(lang('Dissipation','耗散'),143,35,ice);
  label(lang('Noise','噪声'),506,74,peach);
  label(lang('Inflaton field','暴胀场'),320,376,'#d1c6ff');
  const tag=wave(.50);path(v=>[tag[0],tag[1]+15+v*(331-tag[1])],2,'#cfbdff85',1.2);
  dot(tag[0],tag[1],3,'#e4dcff')
 }
 // A two-qubit Haar gate distributes nonzero Pauli weight uniformly among 15 strings.
 // A cut pair is empty on its inner site with probability 1/5 + (4/5) P(both empty).
 // Both gates on the boundaries of a longer interval are independent in a layer.
 function supportMap(depth){
  const rows=Array.from({length:depth+1},()=>new Float64Array(2*depth+1));
  for(const offset of [0,1]){
   const cache=new Map();
   function empty(l,r,t){
    if(l>r||r< -t||l>t)return 1;
    if(t===0)return 0;
    const key=(t*128+l+60)*128+r+60;
    if(cache.has(key))return cache.get(key);
    const parity=(offset+t-1)&1;
    const left=(l&1)===parity?[[l,1]]:[[l+1,.2],[l-1,.8]];
    const right=(r&1)!==parity?[[r,1]]:[[r-1,.2],[r+1,.8]];
    let p=0;
    for(const [i,a] of left)for(const [j,b] of right)p+=a*b*empty(i,j,t-1);
    cache.set(key,p);return p
   }
   for(let t=0;t<=depth;t++)for(let j=-t;j<=t;j++)rows[t][j+depth]+=(1-empty(j,j,t))*.5;
  }
  return rows
 }
 const weights=supportMap(24);
 function chaos(t){
  const f=t%10/10;
  const clock=24*sat(f*1.16),front=Math.floor(clock),k=clock-front;
  const layer=(j)=>weights[front][j]*(1-k)+weights[Math.min(front+1,24)][j]*k;
  const axis=13*sin(t*.48);
  const space=(i,row=clock)=>320+(i-24)*13.4*(.68+.32*row/24)+axis*(row/24-.5);
  const level=i=>76+i*6.6;
  label(lang('Operator spreading','算符弥散'),320,30,ice);
  bloom(320,138,152,'#4385ff',.17);
  // Show successive spatial profiles of the averaged Pauli support.
  for(let i=0;i<25;i++){
   const v=.17+.83*ease((clock-i+2)*.55);
   const row=weights[i];
   for(let j=2;j<=46;j++){
    const w=row[j],x=space(j,i),y=level(i);
    if(w<.018)continue;
    const color=w<.49?'#9687ff':ice;
    c.globalAlpha=v*(.35+w*.6);
    const r=(1.85+.054*i+sin(i+j+t*1.5)*.32)*Math.sqrt(w);
    dot(x,y,r,color);
    if(w>.3&&j!==46)path(u=>[x+u*(space(j+1,i)-x),y],2,color+'65',1.3)
   }
  }
  c.globalAlpha=1;const h=level(clock);
  for(let j=3;j<46;j++){
   const w=layer(j),x=space(j);
   if(w>.01){
    c.globalAlpha=Math.min(1,w*2);spark(x,h,2.9+w*1.9,ice)
   }
  }
  c.globalAlpha=1;
  spark(space(24,0),level(0),5.4,ink);
  for(let i of [-1,1])path(u=>[space(24+i*u*14.4,u*24),level(u*24)],42,'#67cfff52',1.2);
  // Separate qualitative trace: operator support is not the circuit complexity.
  const trace=u=>[74+492*u,349-75*(u+.028*sin(8*u)+.009*sin(25*u))];
  const fade=gradient(74,0,564,0,['#688fff',violet,'#fac0ff']);
  for(let i=0;i<36;i++){
   const q=i/35,[x,y]=trace(q);
   c.globalAlpha=q<=clock/24?.46:.1;
   path(u=>[x,y+(357-y)*u],2,fade,6)
  }
  c.globalAlpha=1;path(trace,90,'#d9b1ff51',1.6);path(trace,90,fade,2.8,0,clock/24);
  spark(...trace(clock/24),5,violet);
  label(lang('Complexity growth','复杂度增长'),320,396,violet)
 }
 const draw=[memory,inflation,chaos];
 function paint(i){
  const el=canvases[i],w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  const d=Math.min(2.5,Math.max(1.6,devicePixelRatio));
  if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
  c=contexts[i];c.setTransform(el.width/640,0,0,el.height/435,0,0);c.clearRect(0,0,640,435);
  c.lineCap='round';c.lineJoin='round';fs=Math.max(16,Math.min(26,14*640/w));
  draw[i](time[i])
 }
 const io=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){const i=canvases.indexOf(target);if(isIntersecting)visible.add(i);else visible.delete(i)}
  force=true
 },{rootMargin:'80px'});
 const size=new ResizeObserver(()=>force=true);
 canvases.forEach(el=>{io.observe(el);size.observe(el)});
 document.fonts.ready.then(()=>force=true);
 function animate(ms){
  requestAnimationFrame(animate);
  if(document.hidden||(!force&&(paused||ms-prev<32)))return;
  const dt=prev?Math.min(.08,(ms-prev)*.001):0;prev=ms;
  for(const i of visible){if(!paused)time[i]+=dt;paint(i)}
  force=false
 }
 requestAnimationFrame(animate);
 return {set(language,freeze){zh=language;paused=freeze;force=true}}
})();
