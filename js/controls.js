'use strict';
const CTRL=(()=>{
const key='dpCtrl:'+location.pathname.replace(/index\.html$/,'');
const c={size:1,alpha:1,left:false,sens:1,bgm:1,sfx:1,now:1};
let saved=null,pads=[];
try{saved=JSON.parse(localStorage.getItem(key))}catch(e){}
if(saved)for(const k of ['size','alpha','left','sens','bgm','sfx'])if(typeof saved[k]===typeof c[k])c[k]=saved[k];
c.now=c.sfx;
c.fresh=!saved;
c.save=()=>{try{localStorage.setItem(key,JSON.stringify({size:c.size,alpha:c.alpha,left:c.left,sens:c.sens,bgm:c.bgm,sfx:c.sfx}))}catch(e){}};
c.layout=()=>{
const g={'-1':null,'1':null},mid=[];
for(const e of pads){
const s=e.style;s.left=s.right=s.scale=s.translate=s.transformOrigin='';s.opacity=c.alpha;
const w=e.offsetWidth,h=e.offsetHeight;if(!w)continue;
const box=e.offsetParent||document.documentElement,W=box.clientWidth,H=box.clientHeight;
let x=e.offsetLeft;const y=e.offsetTop;
if(getComputedStyle(e).transform!=='none')x=e.getBoundingClientRect().left-box.getBoundingClientRect().left;
if(Math.abs((x+w/2)/W-.5)<.1){mid.push(e);continue}
if(c.left){x=W-x-w;s.left=x+'px';s.right='auto'}
const k=x+w/2<W/2?-1:1,b=g[k]||(g[k]={l:1e9,r:0,t:1e9,b:0,W,H,m:[]});
b.l=Math.min(b.l,x);b.r=Math.max(b.r,x+w);b.t=Math.min(b.t,y);b.b=Math.max(b.b,y+h);b.m.push(e,x,y);
}
let up=0;
for(const k of ['-1','1']){
const b=g[k];if(!b)continue;
const h=b.b-b.t,lim=Math.min((b.H-76)/h,b.W*.46/(b.r-b.l)),z=c.size>1?Math.min(c.size,Math.max(1,lim)):c.size,down=z>1?Math.max(0,Math.min(62-b.b+h*z,b.H-14-b.b)):0;
up=Math.max(up,(z-1)*(b.b-b.t));
for(let i=0;i<b.m.length;i+=3){const s=b.m[i].style;s.transformOrigin=((k==='1'?b.r:b.l)-b.m[i+1])+'px '+(b.b-b.m[i+2])+'px';s.scale=z;if(down)s.translate='0 '+down+'px'}
}
if(up>0)for(const e of mid)e.style.translate='0 '+-up+'px';
};
c.attach=(...ids)=>{
pads=ids.map(i=>document.getElementById(i));
const ro=new ResizeObserver(c.layout);for(const e of pads)ro.observe(e);
addEventListener('resize',c.layout);addEventListener('orientationchange',()=>setTimeout(c.layout,300));
c.layout();
};
c.wrap=(name,i)=>{
const f=window[name];
window[name]=function(){const v=arguments[i]*c.now;if(!(v>.0005))return;arguments[i]=v;return f.apply(this,arguments)};
};
c.music=name=>{const f=window[name];window[name]=function(){c.now=c.bgm;f();c.now=c.sfx}};
c.seedAudio=(bgmOff,sfxOff)=>{if(!c.fresh)return;if(bgmOff)c.bgm=0;if(sfxOff)c.sfx=0;c.now=c.sfx;c.save()};
const set=(k,v)=>{c[k]=v;if(k==='sfx')c.now=v;if(k==='size'||k==='alpha'||k==='left')c.layout();c.save()};
const range=(tab,label,k,min,max,hint)=>({tab,type:'range',label,hint,min,max,step:.05,get:()=>c[k],set:v=>set(k,v)});
c.sound=(get,mute)=>[range('sound','배경음','bgm',0,1),Object.assign(range('sound','효과음','sfx',0,1),{done:()=>c.ping&&c.ping()}),{tab:'sound',type:'toggle',label:'소리 끄기',get:()=>!get(),set:v=>mute(!v)}];
c.rows=o=>{
const r=[];
if(o.size!==false)r.push(range('control','버튼 크기','size',.7,1.5));
r.push(range('control','버튼 진하기','alpha',.2,1));
if(o.left!==false)r.push({tab:'control',type:'toggle',label:'왼손 모드',hint:'조이스틱과 버튼 자리를 서로 바꿉니다',get:()=>c.left,set:v=>set('left',v)});
if(o.sens)r.push(range('control',o.sens,'sens',.5,2));
return r;
};
return c;
})();
const optFlag=(tab,label,o,k,save,hint)=>({tab,type:'toggle',label,hint,get:()=>!!o[k],set:v=>{o[k]=v;save()}});
const optGo=(label,text,run,when,more)=>Object.assign({tab:'game',type:'button',label,text,run,when,close:true},more);
DPQuality.manual=true;
DPQuality.onChange((r,m)=>GFX.set(m));
GFX.set(DPQuality.mode);
