'use strict';
function setScreen(s){
G.screen=s;
if(s==='play'||s==='title'||s==='slots')clearModals();
if(s!=='play'){$('combo').classList.add('hide');$('hand2').classList.add('hide')}
$('title').classList.toggle('hide',s!=='title');
$('slots').classList.toggle('hide',s!=='slots');
$('menu').classList.toggle('hide',s!=='menu');
document.body.classList.toggle('touch',touch);
$('result').classList.toggle('hide',s!=='result');
const play=s==='play';
$('hud').classList.toggle('hide',!play||!!photo);
$('stick').classList.toggle('hide',!play||!touch||!!photo||G.auto);
$('fire').classList.toggle('hide',!play||!touch||!!photo||G.auto);
$('tip').classList.add('hide');
$('tray').classList.add('hide');
$('toast').classList.add('hide');
hud.dirty=true;
if(play)updateHud();
layout();
}
function buildSlots(){
const list=$('slotList');list.textContent='';
slots.forEach((d,i)=>{
const el=document.createElement('div');el.className='panel slot';
const f=d?freshData(d):null;
el.innerHTML=f?'<b>💾 '+(i+1)+'</b><div>🏙️ '+Math.min(100,f.stage)+'/100 · ⭐ '+starSum(f)+'</div><small>🪙 '+f.coins+'</small>':'<b>➕ '+(i+1)+'</b><div>새 두부</div><small>&nbsp;</small>';
const go=document.createElement('button');go.className='btn';go.textContent='▶';
go.onclick=()=>{slot=i;data=freshData(slots[i]);data.stage=clamp(data.stage,1,100);save();applySkin();openMenu('lobby');attendance()};
el.appendChild(go);
if(d){
const del=document.createElement('button');del.className='btn';del.textContent='🗑️';
del.onclick=()=>{if(del.dataset.sure){slots[i]=null;store.set('cb_slots',slots);buildSlots()}else{del.dataset.sure=1;del.textContent='🗑️ 한 번 더'}};
el.appendChild(del);
}
list.appendChild(el);
});
}
