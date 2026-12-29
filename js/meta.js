'use strict';
const SHAPES=[{i:'🌶️',n:'고추장 튜브',c:0,g:0},{i:'🍶',n:'간장병',c:100,g:1},{i:'🍅',n:'케첩통',c:200,g:2},{i:'🧄',n:'다진 마늘',c:300,g:3},{i:'🥫',n:'쌈장 캔',c:400,g:4},{i:'🍯',n:'꿀단지',c:600,g:5},{i:'🧂',n:'후추통',c:800,g:6},{i:'🍡',n:'양념 완자',c:1000,g:7}];
const TRAILS=[{i:'🎨',n:'양념색',c:0},{i:'🌈',n:'무지개',c:150},{i:'🌟',n:'금빛',c:250,rgb:[1.6,1.2,.2]},{i:'🤍',n:'눈빛',c:350,rgb:[1.1,1.2,1.4]},{i:'🌸',n:'벚꽃',c:450,rgb:[1.5,.5,.9]},{i:'🫧',n:'물방울',c:550,rgb:[.2,1.3,1.6]},{i:'🔥',n:'불꽃',c:700,rgb:[1.7,.55,.05]},{i:'🍀',n:'새싹',c:900,rgb:[.4,1.6,.3]}];
const SHAPE_GEO=SHAPES.map(s=>SAUCE[s.g]);
const AWARDS=[
['throws','💣','양념 던지기',[10,100,500,1500]],
['cells','🎨','양념한 두부',[1000,10000,50000,200000]],
['clears','🏙️','도시 통과',[1,10,40,100]],
['full','💯','100% 달성',[1,10,30,100]],
['stars','⭐','모은 별',[10,60,150,300]],
['fever','🔥','불맛 발동',[1,10,50,200]],
['balloon','🎈','풍선 터뜨리기',[5,30,100,300]],
['barrel','🫙','고추장통 터뜨리기',[3,20,80]],
['special','🎆','특수 양념 사용',[1,20,100,300]],
['bosses','👑','랜드마크 완성',[1,3,6,10]],
['gadget','🪰','장치 맞히기',[1,15,60]],
['ta','⏱️','타임어택 블록',[500,1500,3000]],
['endless','♾️','무한 연속 도시',[2,5,10]],
['chain','💥','연쇄 최고 %',[40,70,100]],
['daily','📅','오늘의 도시 완료',[1,7,30]],
['missions','🎯','보너스 임무',[1,15,50,100]],
['combo','⚡','최고 콤보',[3,5,8]]];
const MODES=[{k:'time',i:'⏱️',n:'타임어택',d:'60초 동안 많이 양념하기'},{k:'endless',i:'♾️',n:'무한 도시',d:'75% 넘기고 다음 도시'},{k:'daily',i:'📅',n:'오늘의 도시',d:'하루 한 번 새 두부'},{k:'chain',i:'💥',n:'한 방 연쇄',d:'폭탄 하나로 연쇄'}];
const MISSIONS=[
{i:'💣',t:'양념 1개 이상 남기기',ok:()=>G.left>=1},
{i:'🔥',t:'불맛 발동하기',ok:()=>G.fevered},
{i:'🎈',t:'풍선 모두 터뜨리기',ok:()=>!props.some(p=>p.type==='balloon'&&p.alive)},
{i:'💯',t:'100% 양념하기',ok:()=>G.finished}];
const missionOf=n=>MISSIONS[n%MISSIONS.length];
let data=null;
function freshData(d){
return Object.assign({xp:0,lv:1,up:{},streak:0,last:0,chests:0,clearN:0,dq:null,wheel:0,turn:0,free:0,starGot:0,box:0,stage:1,stars:{},best:0,coins:0,shape:0,trail:0,own:{s0:1,t0:1},stat:{},got:{},boss:{},mis:{},day:0,dayBest:0},d||{});
}
function save(){if(slot>=0){slots[slot]=data;store.set('cb_slots',slots)}}
const starSum=d=>Object.values(d.stars||{}).reduce((a,b)=>a+b,0);
function bump(k,v,max){
if(!data||G.screen!=='play'||G.auto||G.shooting)return;
const s=data.stat;
s[k]=max?Math.max(s[k]||0,v):(s[k]||0)+v;
}
function checkAwards(){
if(!data)return;
data.stat.stars=starSum(data);
for(const[k,icon,name,th]of AWARDS){
let t=data.got[k]||0;
while(t<th.length&&(data.stat[k]||0)>=th[t]){t++;data.coins+=30*t;toast('🏆 '+icon+' '+name+' '+t+'단계 +'+30*t+'🪙')}
data.got[k]=t;
}
save();
}
let toastId=0;
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toastId);toastId=setTimeout(()=>e.classList.add('hide'),2200)}
function applySkin(){
const s=data?data.shape:0;
hand.body.geometry=SHAPE_GEO[s];
for(let i=0;i<bombs.length;i++)bombs[i].body.geometry=SHAPE_GEO[s];
}
const trailC=new THREE.Color();
function trailColor(c){
const t=TRAILS[data?data.trail:0];
if(t.rgb)return trailC.setRGB(t.rgb[0],t.rgb[1],t.rgb[2]);
if(data&&data.trail===1)return trailC.setHSL((G.time*1.3)%1,1,.6);
return trailC.copy(c);
}
