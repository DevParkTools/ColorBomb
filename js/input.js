'use strict';
function syncOpt(){
document.querySelectorAll('.tog button').forEach(b=>{const on=opt[b.dataset.k];b.classList.toggle('on',on);b.textContent=on?'ON':'OFF'});
if(master)master.gain.value=opt.sound?.8:0;
}
document.querySelectorAll('.tog button').forEach(b=>b.onclick=()=>{opt[b.dataset.k]=!opt[b.dataset.k];store.set('cb_opt',opt);syncOpt()});
const openSet=()=>{if(MP.on)return;G.paused=true;$('settings').classList.remove('hide')};
const closeSet=()=>{G.paused=false;$('settings').classList.add('hide')};
$('bSet').onclick=openSet;$('bSet2').onclick=openSet;$('bClose').onclick=closeSet;
$('bStart').onclick=()=>{buildSlots();setScreen('slots')};
$('bBack').onclick=()=>setScreen('title');
const home=()=>{flushXp();G.auto=false;G.mode='adventure';if(data){G.stage=Math.min(100,data.stage);checkAwards();openMenu('lobby')}else{G.stage=1;resetStage();setScreen('title')}};
$('bHome').onclick=home;$('bMenu').onclick=home;
$('bAuto').onclick=()=>setAuto(!G.auto);
$('bDemo').onclick=()=>setAuto(true);
$('bQuick').onclick=startQuick;
if(rival){$('vs').textContent='😏 친구는 '+rival+'% 양념했대. ';$('vs').classList.remove('hide');$('bQuick').textContent='💣 3발로 이기기'}
$('bPhoto').onclick=cyclePhoto;
$('pexit').onclick=cyclePhoto;
const retry=()=>startRun(G.mode,G.stage);
$('bRetry').onclick=retry;
$('bCont').onclick=revive;
const next=()=>startRun('adventure',Math.min(100,G.stage+1));
$('bNext').onclick=next;
$('bSave').onclick=()=>{if(cardBlob)download(cardBlob,'colorbomb_score.png')};
$('bShare').onclick=async()=>{
if(!cardBlob)return;
const file=new File([cardBlob],'colorbomb_score.png',{type:'image/png'});
const q=G.mode==='quick',base=location.origin+location.pathname;
const url=q?base+'?c='+Math.max(1,quickPc)+'&d='+quickDay:base;
const text=(q?'3발로 '+quickPc+'% 양념함 🌶️ ':'두부 도시 양념 폭격 🌶️ ')+url;
if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text})}catch(e){}}
else{download(cardBlob,'colorbomb_score.png');if(q&&navigator.clipboard){try{await navigator.clipboard.writeText(text);toast('🔗 도전 링크 복사됨')}catch(e){}}}
};
$('bShots').onclick=shoot;

function aimAt(cx,cy){
const r=canvas.getBoundingClientRect();
ndc.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);
ray.setFromCamera(ndc,camera);
let bt=Infinity;
for(let j=0;j<256;j++){
if(hmap[j]&&ray.ray.intersectBox(cols[j],v4)){const d=v4.distanceToSquared(ray.ray.origin);if(d<bt){bt=d;best.copy(v4)}}
}
if(bt===Infinity){if(!ray.ray.intersectPlane(plane,best))return}
aim.set(clamp(best.x,-HALF+.3,HALF-.3),0,clamp(best.z,-HALF+.3,HALF-.3));
surfaceY(aim);
}
let dragId=-1;
canvas.addEventListener('pointerdown',e=>{
audioInit();
if(photo)fadeExit();
if(e.pointerType==='touch'&&!touch){touch=true;if(G.screen==='play')setScreen('play')}
if(G.screen!=='play'||G.auto||G.paused||dragId!==-1||e.button>0)return;
dragId=e.pointerId;G.aiming=true;
try{canvas.setPointerCapture(e.pointerId)}catch(err){}
aimAt(e.clientX,e.clientY-(e.pointerType==='touch'?56:0));
});
canvas.addEventListener('pointermove',e=>{
if(G.screen!=='play'||G.auto||G.paused)return;
if(e.pointerId===dragId)aimAt(e.clientX,e.clientY-(e.pointerType==='touch'?56:0));
else if(e.pointerType==='mouse'&&dragId===-1)aimAt(e.clientX,e.clientY);
});
canvas.addEventListener('pointerup',e=>{if(e.pointerId!==dragId)return;dragId=-1;G.aiming=false;throwBomb()});
canvas.addEventListener('pointercancel',e=>{if(e.pointerId===dragId){dragId=-1;G.aiming=false}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerdown',audioInit,{once:true});
addEventListener('click',audioInit);

let stickId=-1,jx=0,jy=0;
const stick=$('stick'),knob=$('knob');
function stickMove(e){
const r=stick.getBoundingClientRect(),m=r.width*.36;
let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
const d=Math.hypot(x,y);
if(d>m){x*=m/d;y*=m/d}
jx=x/m;jy=y/m;
knob.style.transform='translate('+x+'px,'+y+'px)';
}
function stickEnd(e){if(e.pointerId!==stickId)return;stickId=-1;jx=jy=0;knob.style.transform=''}
stick.addEventListener('pointerdown',e=>{audioInit();stickId=e.pointerId;try{stick.setPointerCapture(stickId)}catch(err){}stickMove(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)stickMove(e)});
stick.addEventListener('pointerup',stickEnd);
stick.addEventListener('pointercancel',stickEnd);
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();audioInit();throwBomb()});

const keys=new Set();
addEventListener('keydown',e=>{
audioInit();
const k=e.code;
if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
if(e.repeat){keys.add(k);return}
keys.add(k);
if(k==='Escape'&&G.screen==='menu'&&$('settings').classList.contains('hide')){openMenu('lobby');return}
if(k==='Escape'){if(!$('settings').classList.contains('hide'))closeSet();else if(photo){photo=2;cyclePhoto()}else openSet();return}
if(G.paused||G.shooting)return;
if(k==='KeyP'&&G.screen==='play')cyclePhoto();
if(G.screen==='play'&&/^Digit[1-5]$/.test(k))selectBomb(+k.slice(5)-1);
if(G.screen==='play'&&k==='KeyQ')for(let j=1;j<=G.tray.length+1;j++){const n=(G.sel+j)%(G.tray.length+1);if(n===0||G.tray[n-1].n>0){selectBomb(n);break}}
if(G.screen==='menu'&&menuView==='lobby'&&(k==='Space'||k==='Enter'))startRun('adventure',Math.min(100,data.stage));
else if(G.screen==='title'&&(k==='Space'||k==='Enter'))$('bStart').click();
else if(G.screen==='slots'&&/^Digit[123]$/.test(k))$('slotList').children[+k.slice(5)-1].querySelector('button').click();
else if(G.screen==='play'){
if(k==='Space'||k==='Enter'){if(!G.auto)throwBomb()}
if(k==='KeyR'&&!G.auto)retry();
}else if(G.screen==='result'){
if(k==='KeyR')retry();
if((k==='Enter'||k==='Space')){if($('bNext').classList.contains('hide'))retry();else next()}
}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();jx=jy=0;stickId=-1;dragId=-1;G.aiming=false});
document.addEventListener('click',()=>{if(document.activeElement&&document.activeElement.tagName==='BUTTON')document.activeElement.blur()});
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});

function moveAim(dt){
let x=jx,y=jy;
if(keys.has('ArrowLeft')||keys.has('KeyA'))x-=1;
if(keys.has('ArrowRight')||keys.has('KeyD'))x+=1;
if(keys.has('ArrowUp')||keys.has('KeyW'))y-=1;
if(keys.has('ArrowDown')||keys.has('KeyS'))y+=1;
if(!x&&!y)return;
const az=view.azBase+view.orbit,c=Math.cos(az),s=Math.sin(az),sp=11*dt;
aim.x=clamp(aim.x+(x*c+y*s)*sp,-HALF+.3,HALF-.3);
aim.z=clamp(aim.z+(-x*s+y*c)*sp,-HALF+.3,HALF-.3);
surfaceY(aim);
}
