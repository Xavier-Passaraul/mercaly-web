(function(){
var off=function(){try{return localStorage.getItem('mgo-anim-off')==='1'}catch(e){return false}};
if(off()||!document.body.animate)return;
var l=document.querySelector('.tp svg');if(l)l.animate([{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'none'}],{duration:600,fill:'backwards'});
var hd=document.querySelector('.hd');if(hd)hd.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:500,fill:'backwards'});
var body=document.getElementById('a-body');if(!body)return;
var mo=new MutationObserver(function(){var cs=body.querySelectorAll('.card');if(!cs.length)return;mo.disconnect();
cs.forEach(function(e,i){e.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:550,delay:80+i*80,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})})});
mo.observe(body,{childList:true});
})();
