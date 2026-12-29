'use strict';
const title='두부 도시|양념 폭격';
let li=0;
title.split('|').forEach(line=>{
const row=document.createElement('div');
[...line].forEach(ch=>{
if(ch===' ')return;
const s=document.createElement('span');
s.textContent=ch;
s.style.setProperty('--c',['#d42417','#6b3416','#d99a00','#d42417','#4a8f2c','#d42417','#6b3416','#e2571a','#d42417'][li%9]);
s.style.setProperty('--d',(li*.09)+'s');
row.appendChild(s);li++;
});
$('logo').appendChild(row);
});

const screens=[...document.querySelectorAll('.screen')];
let fitting=false;
function fitBox(sc){
const b=sc.querySelector('.box'),cs=getComputedStyle(sc);
const aw=sc.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
const ah=sc.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
const menu=b.id==='menuBox'||sc.id==='slots',cap=aw>ah?980:600;
const fits=z=>{
if(menu){b.style.maxWidth='none';b.style.width=Math.min(cap,aw/z)+'px'}
return b.offsetHeight*z<=ah&&b.offsetWidth*z<=aw+1};
let z=1;
if(!fits(1)){
let lo=.2,hi=1;
for(let i=0;i<8;i++){const m=(lo+hi)/2;if(fits(m))lo=m;else hi=m}
z=lo;fits(z);
}
b.style.scale=z<1?z:'';
}
function fitAll(){fitting=false;for(const sc of screens)if(!sc.classList.contains('hide'))fitBox(sc)}
function queueFit(){if(!fitting){fitting=true;requestAnimationFrame(fitAll)}}
const watcher=new MutationObserver(list=>{for(const m of list)if(m.target.id!=='score'){queueFit();return}});
for(const sc of screens)watcher.observe(sc,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
$('card').addEventListener('load',queueFit);
document.fonts&&document.fonts.ready.then(queueFit);
addEventListener('resize',queueFit);
addEventListener('orientationchange',()=>setTimeout(queueFit,300));
queueFit();
addEventListener('resize',resize);
addEventListener('orientationchange',()=>setTimeout(resize,250));
if(window.visualViewport)visualViewport.addEventListener('resize',resize);
buildCity(stageDef(1));
GFX.bind(l=>{quality=l;resize()});
[[-3,2,4.5,0,450],[4,-3,4,4,850],[1,4,4.2,2,1250]].forEach(b=>setTimeout(()=>{if(G.screen!=='title'||frozen)return;spot.set(b[0],.2,b[1]);surfaceY(spot);blast(spot,b[2],b[3],true);G.hitstop=0},b[4]));
requestAnimationFrame(frame);
setTimeout(()=>$('title').classList.remove('intro'),1600);

window.CB={G,C,aim,view,clearModals,endStage,openMenu,confetti,pct:pctNow,findSpot,throwBomb,props,startRun,stageDef,selectBomb,get data(){return data},get def(){return def},
freeze(v){frozen=v},step(s,draw){for(let i=0;i<Math.round(s*60);i++)update(1/60);if(draw!==false)render(1/60)},
get quality(){return quality},get photo(){return photo},
screenPos(x,y,z){const p=new THREE.Vector3(x,y,z).project(camera),r=canvas.getBoundingClientRect();return[r.left+(p.x+1)/2*r.width,r.top+(1-p.y)/2*r.height]},
bounds(){return corners.map(c=>this.screenPos(c.x,c.y,c.z))}};
