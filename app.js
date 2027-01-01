(()=>{
const $=s=>document.querySelector(s),root=document.documentElement;
const world=$('#world'),head=$('#head'),body=$('#body'),foot=$('#foot'),footer=$('.foot'),scene=$('.scene'),nav=$('#nav'),ink=$('.ink'),btn=$('#fx'),cv=$('#snow'),cx=cv.getContext('2d');
const links=[...nav.querySelectorAll('a')],sleigh=world.querySelector('.sleigh'),sleighs=document.querySelectorAll('.sleigh');
root.classList.add('js');

// links from the former one-page version
const old={experience:'kinh-nghiem','on-page':'seo-on-page','off-page':'seo-off-page',content:'seo-content',tools:'cong-cu',contact:'lien-he'}[location.hash.slice(1)];
if(old&&/\/(index\.html)?$/.test(location.pathname)){location.replace(old+'.html');return}

let on=!matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const v=localStorage.getItem('fx');if(v)on=v==='on'}catch(e){}

/* ---------- snow, sleigh and wind: one loop that never stops between pages ---------- */
let W=0,H=0,flakes=[],raf=0,last=0,dir=1,rush=0,turn=1,sx=null,clock=0;
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
flakes=Array.from({length:Math.min(130,Math.round(W/9))},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.8,s:18+Math.random()*42,a:Math.random()*6.3,w:.4+Math.random()}))}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;clock+=dt;rush*=Math.exp(-dt*2.3);if(rush<.004)rush=0;
const sw=sleigh.offsetWidth;if(sx===null)sx=W*.16;
sx+=dir*(W*.055+34+rush*W*1.15)*dt;if(sx>W+50)sx=-sw-50;if(sx<-sw-50)sx=W+50;
turn+=(dir-turn)*Math.min(1,dt*7);
const u=Math.max(0,Math.min(1,(sx+sw)/(W+sw)));
sleigh.style.transform=`translate(${sx.toFixed(1)}px,${(30*(2*u-1)**2+Math.sin(clock*1.3)*4).toFixed(1)}px) scaleX(${Math.abs(turn)<.06?.06:turn.toFixed(3)}) rotate(${((u-.5)*6*dir).toFixed(2)}deg)`;
cx.clearRect(0,0,W,H);
const w=world.getBoundingClientRect(),f=footer.getBoundingClientRect(),half=Math.min(W,1160)/2,wind=-dir*rush;
for(const k of flakes){k.a+=dt*k.w;k.y+=k.s*dt;k.x+=Math.sin(k.a)*16*dt+wind*(260+k.r*170)*dt;
if(k.y>H+6){k.y=-6;k.x=Math.random()*W}if(k.x<-30)k.x=W+20;else if(k.x>W+30)k.x=-20;
const dark=(k.y>w.top&&k.y<w.bottom-46)||k.y>f.top,open=Math.abs(k.x-W/2)>half||(k.y>w.top&&k.y<w.top+120)||(k.y>w.bottom-130&&k.y<w.bottom)||(k.y>f.top-200&&k.y<f.top);
cx.globalAlpha=open?1:.26;const c=dark?'rgba(255,255,255,.82)':'rgba(120,164,208,.5)';
if(rush>.12){cx.strokeStyle=c;cx.lineWidth=k.r*1.5;cx.lineCap='round';cx.beginPath();cx.moveTo(k.x,k.y);cx.lineTo(k.x-wind*(10+k.r*9),k.y-3);cx.stroke()}
else{cx.fillStyle=c;cx.beginPath();cx.arc(k.x,k.y,k.r,0,6.3);cx.fill()}}
raf=requestAnimationFrame(frame)}
function hills(){const b=scene.getBoundingClientRect(),p=(H-b.top-b.height/2)/(footer.offsetHeight+b.height/2)*.6;scene.style.setProperty('--p',Math.max(0,Math.min(1,p)).toFixed(4))}

/* ---------- things set up again for every page ---------- */
let io;
function prepare(){io&&io.disconnect();
io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
body.querySelectorAll('.body>h2,.body>.shot,.stack .shot,.pair .shot,.split>*,.stages li,.scroll,.body>.rules,.tools article').forEach(e=>{e.classList.add('rise');
if(e.getBoundingClientRect().top<innerHeight)e.classList.add('in','now');else io.observe(e)});
if(on)hills()}
const indexOf=u=>{const n=u.pathname.split('/').pop()||'index.html';return links.findIndex(a=>a.getAttribute('href')===n)};
function mark(i,jump){links.forEach((a,k)=>k===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
const a=links[i];if(!a){ink.style.transform='scaleX(0)';return}
if(jump)ink.style.transition='none';ink.style.transform=`translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth/100})`;if(jump){ink.offsetWidth;ink.style.transition=''}
nav.scrollTo({left:a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2,behavior:jump||!on?'instant':'smooth'})}

/* ---------- moving between pages ---------- */
const store=new Map(),seen={};let token=0,here=indexOf(location),key=(history.state&&history.state.k)||Date.now();
const load=u=>{const h=u.origin+u.pathname;if(!store.has(h))store.set(h,fetch(h).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>new DOMParser().parseFromString(t,'text/html')).catch(e=>{store.delete(h);throw e}));return store.get(h)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));let leaving=[];
async function go(u,pop){
const me=++token,to=indexOf(u),back=to<here;seen[key]=scrollY;
dir=back?-1:1;if(on)rush=1;mark(to);
if(on)leaving.push(...[head.firstElementChild,body,foot].map(e=>e.animate({opacity:0,transform:`translateX(${-dir*54}px)`},{duration:280,easing:'cubic-bezier(.5,0,.85,.45)',fill:'forwards'})));
let d;try{[d]=await Promise.all([load(u),on?wait(280):0])}catch(e){if(me===token)location.href=u.href;return}
if(me!==token)return;
if(!pop){key=Date.now();history.pushState({k:key},'',u.href)}else key=pop.k;
here=to;
const h0=world.offsetHeight,visible=world.getBoundingClientRect().bottom>90;
for(const s of['#head','#body','#foot'])$(s).replaceChildren(...[...d.querySelector(s).childNodes].map(n=>document.importNode(n,true)));
document.title=d.title;
for(const s of['meta[name=description]','meta[property="og:title"]','meta[property="og:description"]','meta[property="og:url"]','link[rel=canonical]']){const a=$(s),b=d.querySelector(s);if(a&&b)for(const t of['content','href'])if(b.hasAttribute(t))a.setAttribute(t,b.getAttribute(t))}
document.body.style.cssText=d.body.style.cssText;
leaving.forEach(a=>a.cancel());leaving=[];
const goal=u.hash&&document.getElementById(decodeURIComponent(u.hash.slice(1)));
scrollTo({top:pop?seen[key]||0:0,behavior:'instant'});if(goal)goal.scrollIntoView({behavior:'instant'});
prepare();
if(on){
const h1=world.offsetHeight;if(!visible)world.animate({opacity:[0,1]},{duration:520,easing:'ease-out'});else if(h0!==h1)world.animate({height:[h0+'px',h1+'px']},{duration:620,easing:'cubic-bezier(.3,.7,.2,1)'});
const o={duration:680,easing:'cubic-bezier(.16,.8,.24,1)',fill:'backwards'},w=head.firstElementChild,parts=w.classList.contains('hero')?[...w.firstElementChild.children,w.lastElementChild]:[...w.children];
parts.forEach((e,i)=>e.animate({opacity:[0,1],transform:[`translateX(${dir*(64+i*16)}px)`,'none']},{...o,delay:40+i*50}));
[body,foot].forEach(e=>e.animate({opacity:[0,1],transform:[`translateX(${dir*54}px)`,'none']},{...o,delay:200}))}
const t=head.querySelector('h1');if(t&&!goal)t.focus({preventScroll:true})}

if(location.protocol!=='file:'){
history.scrollRestoration='manual';history.replaceState({k:key},'');
try{const y=sessionStorage.getItem('y'+key);if(y)addEventListener('load',()=>scrollTo({top:+y,behavior:'instant'}))}catch(e){}
addEventListener('pagehide',()=>{try{sessionStorage.setItem('y'+key,scrollY)}catch(e){}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
const u=new URL(a.href);if(u.origin!==location.origin||indexOf(u)<0)return;
if(indexOf(u)===here){if(!u.hash){e.preventDefault();scrollTo({top:0,behavior:on?'smooth':'instant'})}return}
e.preventDefault();go(u)});
addEventListener('popstate',e=>{const u=new URL(location.href);if(indexOf(u)!==here)go(u,e.state&&e.state.k?e.state:{k:Date.now()});else{const g=u.hash&&document.getElementById(decodeURIComponent(u.hash.slice(1)));g?g.scrollIntoView():scrollTo({top:0})}});
const warm=()=>links.forEach(a=>load(new URL(a.href)).catch(()=>{}));
addEventListener('load',()=>setTimeout(warm,600))}

/* ---------- image viewer, effects switch ---------- */
const lb=$('#lb'),li=$('#lbi');
document.addEventListener('click',e=>{const b=e.target.closest('.zoom');if(b){const i=b.querySelector('img');li.src=i.src;li.alt=i.alt;lb.showModal()}});
$('#lbx').addEventListener('click',()=>lb.close());lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
function set(){root.classList.toggle('fx',on);root.classList.toggle('still',!on);btn.textContent=on?'Tắt hiệu ứng':'Bật hiệu ứng';btn.setAttribute('aria-pressed',on);
sleighs.forEach(i=>i.src=on?'images/santa.svg':'images/santa-still.svg');cancelAnimationFrame(raf);
if(on){size();hills();raf=requestAnimationFrame(frame)}else{sleigh.style.transform='';scene.style.setProperty('--p',.6)}}
btn.addEventListener('click',()=>{on=!on;try{localStorage.setItem('fx',on?'on':'off')}catch(e){}set()});
let tick=false;addEventListener('scroll',()=>{if(on&&!tick){tick=true;requestAnimationFrame(()=>{hills();tick=false})}},{passive:true});
addEventListener('resize',()=>{H=innerHeight;if(innerWidth!==W&&on)size();if(on)hills();mark(here,true)});
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(on&&!document.hidden)raf=requestAnimationFrame(frame)});
set();prepare();mark(here,true);document.fonts&&document.fonts.ready.then(()=>mark(here,true));
})();
