(function(){
var d=document,h=d.documentElement,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
h.classList.remove('no-js');h.classList.add('js');
/* nav */
var nav=$('#nav'),burger=$('.burger'),beam=$('.nav-beam'),tick=false;
function onScroll(){tick=false;var y=window.scrollY||0;nav.classList.toggle('is-solid',y>8);var m=d.documentElement.scrollHeight-window.innerHeight;if(beam)beam.style.transform='scaleX('+(m>0?Math.min(1,y/m):0)+')'}
window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
if(burger){burger.addEventListener('click',function(){var o=nav.classList.toggle('is-open');burger.setAttribute('aria-expanded',o)});
$$('.nav-links a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('is-open');burger.setAttribute('aria-expanded','false')})});
d.addEventListener('keydown',function(e){if(e.key==='Escape'){nav.classList.remove('is-open');burger.setAttribute('aria-expanded','false')}})}
/* movimiento */
var KEY='mgo-motion',mt=$('.motion-toggle');
function sv(){try{return localStorage.getItem(KEY)}catch(e){return null}}
var red=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,pref=sv();
function setMotion(on){h.classList.toggle('motion-off',!on);h.classList.toggle('motion-on',on);if(mt){mt.setAttribute('aria-pressed',on?'true':'false');mt.textContent=on?'Animaciones: sí':'Animaciones: no'}try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}}
var on=pref?pref==='on':!red;h.classList.toggle('motion-off',!on);h.classList.toggle('motion-on',on);
if(mt){mt.hidden=false;mt.setAttribute('aria-pressed',on?'true':'false');mt.textContent=on?'Animaciones: sí':'Animaciones: no';mt.addEventListener('click',function(){setMotion(h.classList.contains('motion-off'))})}
/* reveal + zona visible */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('rv-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
$$('.rv').forEach(function(el,i){if(!el.style.getPropertyValue('--d')){var p=el.parentElement,k=p?Array.prototype.indexOf.call(p.children,el):0;el.style.setProperty('--d',Math.min(k,5)*70+'ms')}io.observe(el)});
var zo=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('on-screen',e.isIntersecting)})});$$('.ph,.section,.oh,.cta').forEach(function(z){zo.observe(z)})}
else{$$('.rv').forEach(function(el){el.classList.add('rv-in')})}
/* año */
var y=$('#year');if(y)y.textContent=new Date().getFullYear();
/* planes: Medio al centro en celular */
$$('.plans').forEach(function(p){var f=$('.feat',p);function c(){if(f&&p.scrollWidth>p.clientWidth+4)p.scrollLeft=f.offsetLeft-(p.clientWidth-f.offsetWidth)/2}c();window.addEventListener('load',c)});
/* hero */
var fsz=$$('.frame-body');function fz(){fsz.forEach(function(f){f.style.setProperty('--h',(f.clientHeight-3)+'px')})}fz();window.addEventListener('resize',fz);window.addEventListener('load',fz);
var hero=$('#hero');
if(hero){var words=$$('.word',hero),shots=$$('.shot',hero),descs=$$('.word-desc p',hero),play=$('.play',hero),cur=0,paused=false;
function go(i){cur=(i+words.length)%words.length;words.forEach(function(w,k){w.classList.toggle('is-active',k===cur);w.setAttribute('aria-pressed',k===cur)});shots.forEach(function(s,k){s.classList.toggle('is-active',k===cur)});descs.forEach(function(p,k){p.classList.toggle('is-active',k===cur)});
var b=$('.word-bar',words[cur]);if(b){b.style.animation='none';void b.offsetWidth;b.style.animation=''}}
words.forEach(function(w,k){w.addEventListener('click',function(){go(k)});var b=$('.word-bar',w);b.addEventListener('animationend',function(){if(!paused&&k===cur)go(cur+1)})});
if(play)play.addEventListener('click',function(){paused=!paused;hero.classList.toggle('is-paused',paused);play.setAttribute('aria-pressed',paused);$('span',play).textContent=paused?'Reanudar':'Pausar'});
var fs=$$('.frame-body');function sz(){fs.forEach(function(f){f.style.setProperty('--h',(f.clientHeight-3)+'px');f.parentElement.style.setProperty('--h',(f.clientHeight-3)+'px')})}sz();window.addEventListener('resize',sz);window.addEventListener('load',sz);
if(hero&&'IntersectionObserver' in window){new IntersectionObserver(function(es){var v=es[0].isIntersecting;hero.classList.toggle('is-paused',!v||paused)}).observe(hero)}
go(0)}
})();
