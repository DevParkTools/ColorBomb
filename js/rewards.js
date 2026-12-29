'use strict';
const UPG=[{k:'r',i:'💥',n:'폭발 범위',d:'범위 +4%',max:10,c:l=>80+l*60},{k:'b',i:'💣',n:'추가 양념',d:'시작 양념 +1',max:3,c:l=>400+l*500},{k:'c',i:'🪙',n:'코인 보너스',d:'코인 +10%',max:10,c:l=>100+l*80},{k:'s',i:'🎆',n:'특수 양념 지참',d:'특수 양념 +1',max:3,c:l=>300+l*400}];
const upOf=k=>data&&!G.auto&&!G.shooting&&G.screen!=='title'&&G.mode!=='daily'&&G.mode!=='chain'&&G.mode!=='quick'?data.up[k]||0:0;
const CALL=['간 좋다!','칼칼해!','밥도둑!','원조 맛집!!','미쉐린!!!','양념의 신!!!'];
const needXp=l=>l<2?25:20+l*25;
const xy=new THREE.Vector3(),floats=[],FCOL=['#ff4d8d','#ffa62b','#ffe14d','#4ee68f','#40ccff','#a37bff'];
for(let i=0;i<8;i++){const s=document.createElement('span');$('floats').appendChild(s);floats.push(s)}
let floatI=0,comboId=0;
function floatText(x,y,z,text,color){
if(photo||G.shooting)return;
xy.set(x,y,z).project(camera);
const s=floats[floatI=(floatI+1)%floats.length];
s.textContent=text;s.style.color=color;
s.style.left=clamp((xy.x+1)*50,12,88)+'%';s.style.top=clamp((1-xy.y)*50,18,78)+'%';
s.classList.remove('go');void s.offsetWidth;s.classList.add('go');
}
function buzz(p){if(opt.vib&&!G.auto&&!G.shooting&&navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(p)}
function showCombo(){
const e=$('combo');
if(G.combo<2||photo){e.classList.add('hide');return}
e.innerHTML='<b>x'+G.combo+'</b> COMBO';e.classList.remove('hide');e.style.animation='none';void e.offsetWidth;e.style.animation='';
clearTimeout(comboId);comboId=setTimeout(()=>e.classList.add('hide'),2600);
}
function endBurst(){
const n=G.burst;G.burst=0;
if(n<12){G.combo=0;showCombo();return}
G.combo++;G.maxCombo=Math.max(G.maxCombo,G.combo);
const tier=Math.min(CALL.length-1,Math.floor(n/45)+(G.combo>2?1:0));
floatText(G.hitX,3,G.hitZ,CALL[tier]+' +'+n*10*G.combo,FCOL[tier]);
showCombo();
tone(440*Math.pow(2,Math.min(12,G.combo*2)/12),.22,'square',.06);
if(tier>=3){shake=Math.max(shake,.7);G.flash=Math.max(G.flash,.16);buzz([20,30,40]);confetti(40,.5,.4)}
if(G.combo>=3&&G.screen==='play'&&!G.auto)bump('combo',G.combo,true);
}
function celebrate(sec){G.party=sec;G.partyR=0;G.partyT=0}
function updateParty(dt){
if(G.party<=0)return;
G.party-=dt;
const r0=G.partyR;G.partyR+=dt*16;
if(r0<13)for(let i=0;i<C.n;i++){const d=Math.hypot(C.x[i],C.z[i]);if(d>=r0&&d<G.partyR){C.vel[i]=8;C.glow[i]=.8}}
G.partyT-=dt;
if(G.partyT<=0){
G.partyT=.22;
const k=Math.floor(Math.random()*6);
v4.set((Math.random()-.5)*16,6+Math.random()*6,(Math.random()-.5)*12);
splash(v4,PALETTE[k],34,.9);ring(v4.x,v4.y,v4.z,2.6,PALETTE[(k+2)%6],.5,0);
tone(700+Math.random()*700,.3,'sine',.05,0,200);noise(.18,5000,600,.08);
}
}
const fx=$('fx'),fxc=fx.getContext('2d'),NC=160,cx=new Float32Array(NC),cy=new Float32Array(NC),cvx=new Float32Array(NC),cvy=new Float32Array(NC),cl=new Float32Array(NC),ck=new Uint8Array(NC);
let confI=0,fxLive=false,fxs=1;
function confetti(n,px,py){
if(photo||G.shooting)return;
n=Math.ceil(n*.35);
fxs=Math.min(devicePixelRatio||1,2);
const fw=Math.round(innerWidth*fxs),fh=Math.round(innerHeight*fxs);
if(fx.width!==fw||fx.height!==fh){fx.width=fw;fx.height=fh}
fxc.setTransform(fxs,0,0,fxs,0,0);
for(let j=0;j<n;j++){
const i=confI=(confI+1)%NC,a=Math.random()*TAU,s=120+Math.random()*380;
cx[i]=innerWidth*px;cy[i]=innerHeight*py;cvx[i]=Math.cos(a)*s;cvy[i]=Math.sin(a)*s-260;cl[i]=1.2+Math.random();ck[i]=Math.floor(Math.random()*6);
}
fxLive=true;
}
function updateFx(dt){
if(G.cntT>0){
G.cntT=Math.max(0,G.cntT-dt);
$('score').textContent=G.cntPre+Math.round(G.cntTo*(1-Math.pow(G.cntT/.9,3)))+G.cntSuf;
}
if(!fxLive)return;
fxc.clearRect(0,0,fx.width,fx.height);
let any=false;
for(let i=0;i<NC;i++){
if(cl[i]<=0)continue;
cl[i]-=dt;cvy[i]+=620*dt;cvx[i]*=1-dt;cx[i]+=cvx[i]*dt;cy[i]+=cvy[i]*dt;any=true;
fxc.fillStyle=FCOL[ck[i]];
const w=8*Math.abs(Math.sin(cl[i]*9+i))+2;
fxc.fillRect(cx[i],cy[i],w,12);
}
fxLive=any;
}
const modals=[];
let modalOpen=false;
function modal(html,ok,onOpen){modals.push({html,ok,onOpen});if(!modalOpen)nextModal()}
function nextModal(){
const m=modals.shift();
modalOpen=!!m;
$('over').classList.toggle('hide',!m);
if(!m)return;
$('overBox').innerHTML=m.html+'<button class="big" id="overOk">'+(m.ok||'✔️')+'</button>';
const go=$('overOk');
go.onclick=()=>{audioInit();if(m.onOpen){const f=m.onOpen;m.onOpen=null;f(go)}else nextModal()};
}
function clearModals(){modals.length=0;nextModal()}
function reward(c){data.coins+=c;save()}
function openChest(gold,done,banked){
const locked=SHAPES.map((s,i)=>['s'+i,s,0]).concat(TRAILS.map((s,i)=>['t'+i,s,1])).filter(o=>!data.own[o[0]]);
const first=!data.chests;
modal('<div class="ttl">'+(gold?'🌟 황금 상자':'🎁 보상 상자')+'</div><div class="chest'+(gold?' gold':'')+'" id="chest">🎁</div><div id="loot">눌러서 열기</div>','🔓 열기',go=>{
data.chests++;
if(banked)data.box=Math.max(0,data.box-1);
let text,icon;
if(locked.length&&(first||Math.random()<(gold?.45:.08))){
const o=locked[first?0:Math.floor(Math.random()*locked.length)];
data.own[o[0]]=1;data[o[2]?'trail':'shape']=+o[0].slice(1);applySkin();icon=o[1].i;text='새 '+(o[2]?'꼬리 효과':'양념통 모양')+' · '+o[1].n+'!';
}else{
const roll=Math.random(),c=Math.round((gold?150:30)*(roll<.06?5:roll<.3?2:1)*(1+.1*(data.up.c||0)));
data.coins+=c;icon=roll<.06?'💰':'🪙';text=(roll<.06?'잭팟! ':'')+'+'+c+'🪙';
}
save();
$('chest').textContent=icon;$('chest').classList.add('open');$('loot').textContent=text;
go.textContent='✔️';sndArp(10,523);buzz([30,40,60]);confetti(90,.5,.45);
if(done)done();
});
}
function addXp(v){
data.xp+=v;
while(data.xp>=needXp(data.lv)){
data.xp-=needXp(data.lv);data.lv++;
const c=40+data.lv*10;data.coins+=c;
modal('<div class="ttl rainbow">LEVEL UP!</div><div class="chest open">⭐</div><div>Lv.'+data.lv+' · +'+c+'🪙</div>');
}
save();
}
function flushXp(){if(!data||!G.pendingXp)return;const v=G.pendingXp;G.pendingXp=0;addXp(v)}
const DAYR=[50,80,120,160,220,300,600];
function attendance(){
if(!data||data.last===today())return;
const y=new Date();y.setDate(y.getDate()-1);
const yk=y.getFullYear()*10000+(y.getMonth()+1)*100+y.getDate();
data.streak=data.last===yk?data.streak+1:1;data.last=today();
const d=(data.streak-1)%7;
data.coins+=DAYR[d];save();
modal('<div class="ttl">📅 출석 '+data.streak+'일째</div><div class="grid four">'+DAYR.map((c,i)=>'<div class="tile'+(i<d?' dim':i===d?' on pulse':'')+'"><b>'+(i===6?'🎁':'🪙')+'</b><small>'+(i+1)+'일 · '+c+'</small></div>').join('')+'</div><div>+'+DAYR[d]+'🪙 받았어요</div>');
if(d===6)openChest(true);
}
const QUESTS=[['throws','💣','양념 던지기',20],['cells','🎨','두부 양념하기',1500],['clears','🏙️','도시 통과',3],['fever','🔥','불맛 발동',3],['balloon','🎈','풍선 터뜨리기',8],['special','🎆','특수 양념 쓰기',5],['barrel','🫙','고추장통 터뜨리기',3],['gadget','🪰','장치 맞히기',2]];
function quests(){
const t=today();
if(!data.dq||data.dq.day!==t){
const list=[];
for(let i=0;i<3;i++){const q=QUESTS[(t+i*3)%QUESTS.length];list.push({k:q[0],base:data.stat[q[0]]||0,got:0})}
data.dq={day:t,list,all:0};save();
}
return data.dq.list.map(o=>{const q=QUESTS.find(x=>x[0]===o.k),v=Math.min(q[3],(data.stat[o.k]||0)-o.base);return{o,i:q[1],n:q[2],max:q[3],v,done:v>=q[3]}});
}
const claimable=()=>quests().filter(q=>q.done&&!q.o.got).length;
const starChests=()=>Math.floor(starSum(data)/12)-data.starGot;
const WHEEL=[['🪙30',30],['🪙60',60],['🪙100',100],['🎁',0],['🪙40',40],['🪙200',200],['🪙50',50],['💰500',500]];
let spinning=false;
function spin(){
if(spinning)return;
const free=data.wheel!==today();
if(!free&&data.coins<100){toast('🪙 부족해요');return}
if(free)data.wheel=today();else data.coins-=100;
spinning=true;
const roll=Math.random(),k=roll<.04?7:roll<.12?5:roll<.24?3:[0,1,2,4,6][Math.floor(Math.random()*5)];
data.turn=(Math.floor(data.turn/360)+5)*360+360-(k*45+22.5);
if(WHEEL[k][1])data.coins+=WHEEL[k][1];
save();
const w=$('wheel');void w.offsetWidth;w.style.transform='rotate('+data.turn+'deg)';
for(let i=0;i<18;i++)setTimeout(()=>tone(900,.04,'square',.05),i*i*9);
setTimeout(()=>{
spinning=false;
if(menuView!=='wheel'||G.screen!=='menu')return;
if(WHEEL[k][1]){modal('<div class="ttl">🎡</div><div class="chest open">'+(k===7?'💰':'🪙')+'</div><div>+'+WHEEL[k][1]+'🪙</div>');sndArp(8,523);confetti(70,.5,.45)}else openChest(true);
openMenu('wheel');
},3200);
}
function canRevive(){return G.mode==='adventure'&&data&&!G.auto&&!G.cont&&pctNow()>=def.goal-.2}
function revive(){
const free=data.free!==today();
if(!free&&data.coins<60){toast('🪙 부족해요');return}
if(free)data.free=today();else data.coins-=60;
save();clearModals();
G.cont=1;G.screen='play';setScreen('play');G.left+=2;G.overT=0;hud.dirty=true;updateHud();
popup('💣 +2');sndArp(6,523);
}
function resultFx(s,clear,rec,coins,chestOk){
$('combo').classList.add('hide');$('hand2').classList.add('hide');$('edge').classList.add('hide');
$('stars').innerHTML=[0,1,2].map(i=>'<span style="animation-delay:'+(.3+i*.35)+'s">'+(i<s?'⭐':'☆')+'</span>').join('');
for(let i=0;i<s;i++)setTimeout(()=>{if(G.screen!=='result')return;tone(660*Math.pow(2,i*4/12),.3,'triangle',.16);buzz(30);confetti(26,.3+i*.2,.28)},(.55+i*.35)*1000);
const m=$('score').textContent.match(/^(\D*)(\d+)(.*)$/);
if(m){G.cntPre=m[1];G.cntTo=+m[2];G.cntSuf=m[3];G.cntT=.9}
$('rec').classList.toggle('hide',!rec);
const p=pctNow(),rv=!clear&&canRevive(),gap=Math.ceil((def.goal-p)*100);
$('near').classList.toggle('hide',!rv);
$('bCont').classList.toggle('hide',!rv);$('result').classList.toggle('rv',rv);
if(rv){$('near').textContent=gap>0?'😱 단 '+gap+'% 남았어요!':'😱 거의 다 됐어요!';$('bCont').textContent='💣+2 이어하기 · '+(data.free!==today()?'무료':'🪙60')}
if(clear){celebrate(3);confetti(110,.5,.35);buzz([40,60,40,60,90])}
if(data){
const gold=chestOk&&data.clearN%5===0;
G.pendingXp+=15+s*10+G.maxCombo*3;
if(chestOk){data.box++;save()}
setTimeout(()=>{if(G.screen!=='result')return;flushXp();if(chestOk&&data.box>0)openChest(gold,null,true)},1500);
}
}
addEventListener('keydown',e=>{
if(!modalOpen)return;
e.stopImmediatePropagation();
if((e.code==='Enter'||e.code==='Space')&&!e.repeat){e.preventDefault();$('overOk').click()}
},true);
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
