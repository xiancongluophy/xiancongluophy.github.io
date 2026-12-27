const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const papers=[
 ['Hidden quantum-informatic symmetries of quasi-de Sitter backgrounds','S. Brahma, J. Calderón-Figueroa, Xiancong Luo, V. Vennin','Preprint (2026)','2607.00636'],
 ['Time-convolutionless cosmological master equations: late-time resummations and decoherence for non-local kernels','S. Brahma, J. Calderón-Figueroa, Xiancong Luo','JCAP 08 (2025) 019','2407.12091','10.1088/1475-7516/2025/08/019'],
 ['Finite complexity of the de Sitter vacuum','S. Brahma, L. Hackl, M. Hassan, Xiancong Luo','Phys. Rev. D 111 (2025) L101902','2409.13932','10.1103/PhysRevD.111.L101902'],
 ['The special case of slow-roll attractors in de Sitter: non-Markovian noise and evolution of entanglement entropy','S. Brahma, J. Calderón-Figueroa, Xiancong Luo, D. Seery','JCAP 04 (2025) 050','2411.08632','10.1088/1475-7516/2025/04/050'],
 ['Benchmarking quantum chaos from geometric complexity','A. Bhattacharyya, S. Brahma, S. Chowdhury, Xiancong Luo','JHEP 03 (2025) 177','2410.18754','10.1007/JHEP03(2025)177']
];
$('#bibliography').innerHTML=papers.map(([t,a,v,id,doi])=>`<article class="paper"><h3><a href="https://arxiv.org/abs/${id}">${t}</a></h3><p>${a.replace('Xiancong Luo','<strong>Xiancong Luo</strong>')}</p><div class="refs">${doi?`<a href="https://doi.org/${doi}">${v}</a>`:'<span data-zh="预印本（2026）">Preprint (2026)</span>'}<a href="https://arxiv.org/abs/${id}">arXiv:${id}</a><a href="https://arxiv.org/pdf/${id}">PDF</a></div></article>`).join('');
let lang=false, paused=matchMedia('(prefers-reduced-motion: reduce)').matches, mode=0;
// Link each illustration to the corresponding paper, without equating them.
all('.chapter').forEach((chapter,i)=>{
 const [title,,venue,id]=papers[[3,1,4][i]];
 chapter.insertAdjacentHTML('beforeend',`<a class="citation" href="https://arxiv.org/abs/${id}">
 <span class="journal"><svg aria-hidden="true"><use href="#book"/></svg><span data-zh="相关论文">Related paper</span><span>${venue}</span></span>
 <span class="paper-title">${title}</span></a>`)
});
const translate=all('[data-zh]').map(el=>[el,el.textContent]);
function icon(id,symbol,title){
 const el=$(id);el.querySelector('use').setAttribute('href','#'+symbol);el.setAttribute('aria-label',title);el.title=title
}
function update(){
 research.set(lang,paused);
 icon('#anim',paused?'play':'pause',paused?(lang?'播放动画':'Play animation'):(lang?'暂停动画':'Pause animation'));
 root.classList.toggle('frozen',paused);
 $('.model').setAttribute('aria-label',lang?'向下滚动，星系逐渐变成量子概率云。拖动或按左右键旋转。':'Scroll from a galaxy to a quantum cloud. Drag or use arrow keys to rotate.');
 $('#menu').setAttribute('aria-label',lang?'菜单':'Menu');
}
function language(zh){
 lang=zh;root.lang=zh?'zh-CN':'en';$('#lang').textContent=zh?'EN':'中文';$('#lang').lang=zh?'en':'zh-CN';
 translate.forEach(([el,en])=>el.textContent=zh?el.dataset.zh:en);
 document.title=lang?'骆显骢 · 理论物理':'Xiancong Luo · Theoretical Physics';update()
}
$('#lang').onclick=()=>{language(!lang);try{localStorage.setItem('zh',String(lang))}catch{}};
$('#anim').onclick=()=>{paused=!paused;update()};
function menu(open){$('#menu').setAttribute('aria-expanded',open);$('nav').classList.toggle('open',open)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function scrolled(){
 root.classList.toggle('scrolled',scrollY>40);
 const rect=$('#research').getBoundingClientRect();
 const f=Math.max(0,Math.min(1,(innerHeight-rect.top)/(.58*innerHeight),rect.bottom/(.52*innerHeight)));
 root.style.setProperty('--shade',f);
 root.classList.toggle('reading',rect.bottom<=innerHeight);
 $('.stage').inert=f>.7||(rect.bottom<=innerHeight&&innerWidth<=820);
 mode=all('.story > section').filter(el=>el.getBoundingClientRect().top<innerHeight*.52).length;
 all('nav a').forEach((a,i)=>a.classList.toggle('active',i===mode-1))
}
new ResizeObserver(scrolled).observe($('#research'));
addEventListener('scroll',scrolled,{passive:true});addEventListener('resize',scrolled);scrolled();
let zh=false;try{zh=localStorage.getItem('zh')==='true'}catch{}language(zh);
// Sparse foreground stars remain visible even when WebGL is unavailable.
let seed=915;const rng=()=>((seed=seed*16807%2147483647)/2147483647);
for(let i=0;i<95;i++){
 const star=document.createElement('i'),x=rng()*100,y=rng()*100;
 if(x<44&&y>15&&y<80)continue;
 star.style.cssText='left:'+x+'%;top:'+y+'%;width:'+(rng()*1.7+.8)+'px;animation-delay:-'+rng()*8+'s;animation-duration:'+(3+rng()*5)+'s';
 $('.stars').append(star)
}
for(let i=0;i<3;i++){
 const meteor=document.createElement('b');
 meteor.style.cssText='left:'+ [54,92,34][i]+'%;top:'+ [8,40,68][i]+'%;animation-delay:-'+[16,9,2][i]+'s';
 $('.stars').append(meteor)
}
