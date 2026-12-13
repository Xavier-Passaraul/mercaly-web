(function(){function off(){try{return localStorage.getItem('mgo-anim-off')==='1'}catch(e){return false}}
var s=document.getElementById('s-show'),p=document.getElementById('s-pw');
var E='cubic-bezier(.2,.8,.2,1)';
var bt=document.querySelector('.bt');if(bt)bt.addEventListener('pointerdown',function(e){if(off()||!bt.animate)return;var r=bt.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,x=document.createElement('span');x.className='rp';x.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';bt.appendChild(x);x.animate([{transform:'scale(0)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:600,easing:'ease-out'}).onfinish=function(){x.remove()}});
var BB=[[64,'8%','12%',.5],[120,'86%','8%',.4],[44,'92%','62%',.45],[90,'4%','78%',.35],[30,'30%','90%',.4],[56,'70%','88%',.35]];
var bd=document.querySelector('.bd');BB.forEach(function(b){var i=document.createElement('i');i.className='bb';i.style.cssText='width:'+b[0]+'px;height:'+b[0]+'px;left:'+b[1]+';top:'+b[2]+';opacity:'+b[3];bd.appendChild(i)});
var pn=document.querySelector('.pn');[[26,'14%','20%'],[40,'46%','78%'],[18,'80%','30%'],[30,'62%','12%']].forEach(function(b){var i=document.createElement('i');i.className='bb';i.style.cssText='width:'+b[0]+'px;height:'+b[0]+'px;left:'+b[1]+';top:'+b[2]+';opacity:.55;background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.9),rgba(15,148,73,.18) 60%,rgba(15,148,73,.06))';pn.appendChild(i)});
if(off()||!document.body.animate)return;
var svg=document.querySelector('.lw svg'),gg=svg.querySelectorAll('g'),mk=[].slice.call(gg[0].children),go=svg.querySelector(':scope>circle'),gl=[].slice.call(gg[1].children);
mk.forEach(function(e,i){var L=e.getTotalLength();e.style.strokeDasharray=L;e.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:1100,delay:350+i*420,easing:'cubic-bezier(.45,0,.2,1)',fill:'backwards'})});
go.style.transformBox='fill-box';go.style.transformOrigin='center';go.animate([{transform:'scale(0)',opacity:0},{transform:'scale(1.12)',opacity:1},{transform:'scale(1)',opacity:1}],{duration:800,delay:1700,easing:E,fill:'backwards'});
gl.forEach(function(e,i){var L=e.getTotalLength();e.style.strokeDasharray=L;e.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:800,delay:2200+i*250,easing:'ease-out',fill:'backwards'})});
var lw=document.querySelector('.lw');var fl=lw.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 -10px',rotate:'.8deg'},{translate:'0 2px',rotate:'-.6deg'}],{duration:4200,delay:3000,direction:'alternate',iterations:Infinity,easing:'ease-in-out',fill:'backwards'});
var gp=go.animate([{filter:'brightness(1)'},{filter:'brightness(1.25)'},{filter:'brightness(1)'}],{duration:2600,delay:3000,iterations:Infinity,easing:'ease-in-out'});
setInterval(function(){if(off()){fl.pause();gp.pause()}else{fl.play();gp.play()}},600);
var cp=document.querySelector('.lw p');if(cp)cp.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:700,delay:2600,easing:E,fill:'backwards'});
var c=document.querySelector('.cd');c.animate([{opacity:0,transform:'translateY(40px) scale(.97)'},{opacity:1,transform:'none'}],{duration:800,delay:100,easing:E,fill:'backwards'});
[].forEach.call(document.querySelectorAll('.fm h1,.fm .f,.fm .shw,.fm .bt,.fm .lk'),function(e,i){e.animate([{opacity:0,transform:'translateX(30px)'},{opacity:1,transform:'none'}],{duration:600,delay:500+i*80,easing:E,fill:'backwards'})});
var t=document.querySelector('.tp');t.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:700,delay:100,easing:E,fill:'backwards'});
[].forEach.call(document.querySelectorAll('.bb'),function(b,i){var a=b.animate([{translate:'0 0'},{translate:(i%2?'14px':'-14px')+' '+(-22-i*3)+'px'}],{duration:5000+i*900,direction:'alternate',iterations:Infinity,easing:'ease-in-out',delay:-i*700});setInterval(function(){off()?a.pause():a.play()},600)});
[].forEach.call(document.querySelectorAll('.pn .o'),function(o,i){var a=o.animate([{translate:'0 0',scale:1},{translate:'6% 5%',scale:1.08}],{duration:7000+i*1500,direction:'alternate',iterations:Infinity,easing:'ease-in-out'});setInterval(function(){off()?a.pause():a.play()},600)})})();

(function(){var vs=[].slice.call(document.querySelectorAll('.vw')),by={};vs.forEach(function(v){by[v.id.slice(2)]=v});var cur=by.entrar,busy=false;
function offA(){try{return localStorage.getItem('mgo-anim-off')==='1'||!document.body.animate}catch(e){return !document.body.animate}}
function put(n){var nx=by[n]||by.entrar;if(nx===cur)return;document.title=nx.getAttribute('data-t')+' · MerkalyGo';
 var lw=document.querySelector('.lw');
 function swap(){cur.classList.remove('on');nx.classList.add('on');var o=cur;cur=nx;var i=nx.querySelector('input:not(.hp input)');if(i&&matchMedia('(hover:hover)').matches)try{i.focus({preventScroll:true})}catch(e){}}
 if(offA()){swap();return}
 busy=true;var out=cur.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-36px)'}],{duration:220,easing:'ease-in',fill:'forwards'});
 if(lw)lw.animate([{scale:'1'},{scale:'1.06'},{scale:'1'}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'});
 out.onfinish=function(){out.cancel();swap();[].forEach.call(nx.children,function(e,k){e.animate([{opacity:0,transform:'translateX(36px)'},{opacity:1,transform:'none'}],{duration:450,delay:k*55,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})});busy=false}}
document.addEventListener('click',function(e){var a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();var n=a.getAttribute('data-go');if(location.hash!=='#'+n)history.pushState(null,'','#'+n);put(n)});
window.addEventListener('popstate',function(){put(location.hash.slice(1)||'entrar')});
var h=location.hash.slice(1);if(by[h]&&h!=='entrar'){by.entrar.classList.remove('on');by[h].classList.add('on');cur=by[h];document.title=cur.getAttribute('data-t')+' · MerkalyGo'}
[['r-show','r-pw','r-pw2'],['s-show','s-pw']].forEach(function(g){var b=document.getElementById(g[0]);if(b)b.addEventListener('change',function(e){g.slice(1).forEach(function(i){document.getElementById(i).type=e.target.checked?'text':'password'})})});
})();
