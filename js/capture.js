'use strict';
function setAuto(on){
G.auto=on;
if(on){
G.mode='adventure';
if(G.screen!=='play'){slot=-1;data=null;G.mode='adventure'}
resetStage();setScreen('play');G.reel=0;G.autoT=0;
}else{if(data){G.mode='adventure';G.stage=Math.min(100,data.stage);openMenu('lobby')}else{G.stage=1;resetStage();setScreen('title')}}
}
const REEL=[1.6,2.7,3.8,4.9,8.4,9.6,10.8];
function updateAuto(dt){
const t=G.reel,n=t+dt;G.reel=n;
const at=s=>t<s&&n>=s;
if(at(.08)){
v3.set(0,.2,0);surfaceY(v3);blast(v3,5,0,true);
for(let i=0;i<6;i++){const a=i/6*TAU;spot.set(Math.cos(a)*6,.2,Math.sin(a)*6);surfaceY(spot);launch(spot,2.2,(i+1)%6,v1.set(spot.x*.2,14,spot.z*.2),.5+i*.09,1,false)}
}
if(!G.finished){
for(let k=0;k<REEL.length;k++)if(at(REEL[k])){findSpot(aim,RADIUS*.8,6);throwBomb()}
if(at(6)&&!G.fevered)startFever();
if(at(12.4))finale();
view.orbit=Math.sin(n*.35)*.28;
}else{
view.orbit+=dt*.55;
if(G.finaleT>4){G.stage=(G.stage+10)%100+1;resetStage();G.reel=0}
}
fit();
}

function cyclePhoto(){
photo=(photo+1)%3;
const p=!!photo;
$('pexit').classList.toggle('hide',!p);
$('pexit').textContent=photo===1?'1:1 ➜ 9:16':'9:16 ➜ ✖';
if(p){$('tip').classList.add('hide');fadeExit()}
$('pop').style.visibility=p?'hidden':'';
resize();
if(G.screen==='play')setScreen('play');
resize();
}
let fadeId=0;
function fadeExit(){$('pexit').classList.remove('faded');clearTimeout(fadeId);fadeId=setTimeout(()=>$('pexit').classList.add('faded'),1800)}

async function shoot(){
if(G.shooting)return;
G.shooting=true;
$('settings').classList.add('hide');
const prevMode=G.mode;G.mode='adventure';
const prevPhoto=photo,prevStage=G.stage,prevScreen=G.screen,prevAuto=G.auto,prevSound=opt.sound;
opt.sound=false;G.auto=true;photo=1;G.paused=false;
resize();setScreen('play');$('pop').style.visibility='hidden';
const step=(s)=>{for(let i=0;i<Math.round(s*60);i++){update(1/60);if(s*60-i<40)render(1/60)}};
const hit=(x,z,r,ci)=>{v3.set(x,0,z);surfaceY(v3);blast(v3,r,ci,true)};
const scenes=[
()=>{hit(0,0,6,0);step(.5);hit(-5,4,3.5,2);step(.2)},
()=>{hit(-4,-3,4,4);step(1);hit(4,3,4,1);step(.28)},
()=>{hit(-4,4,5,3);hit(4,-4,4.5,5);step(.9);launchPoint(start);v3.set(1,.2,-2);surfaceY(v3);launch(v3,4,0,start,.6,4,false);step(.36)},
()=>{hit(0,0,3.6,2);step(.8);startFever();step(1.25)},
()=>{finale();step(.55)},
()=>{finale();step(2.6)},
()=>{hit(-5,5,4,0);hit(5,-5,4,3);step(1.2);hit(5,5,4,4);hit(-5,-5,4,1);step(.45)},
()=>{for(let i=0;i<6;i++){const a=i/6*TAU;hit(Math.cos(a)*5,Math.sin(a)*5,4,i)}step(.55)}
];
const angles=[0,.7,-.5,.35,-.8,.55,.2,-.25];
for(let i=0;i<8;i++){
G.stage=[1,13,25,37,50,62,76,90][i];resetStage();view.orbit=angles[i];fit();
scenes[i]();
view.orbit=angles[i];
render(0);
await new Promise(res=>canvas.toBlob(b=>{download(b,'colorbomb_'+(i+1)+'.png');res()},'image/png'));
await new Promise(res=>setTimeout(res,450));
}
opt.sound=prevSound;G.auto=prevAuto;photo=prevPhoto;G.stage=prevStage;G.mode=prevMode;
resize();resetStage();$('pop').style.visibility=photo?'hidden':'';
G.shooting=false;
if(prevScreen==='menu')openMenu(menuView);else setScreen(prevScreen==='result'?'play':prevScreen);
}
