'use strict';
const G={screen:'title',left:BOMBS,stage:1,ci:0,time:0,clock:0,hitstop:0,slow:0,flash:0,fever:0,fevered:false,feverQ:0,feverT:0,finished:false,finaleT:0,overT:0,paused:false,auto:false,autoT:0,reel:0,dragging:false,aiming:false,capT:1.6,thrown:0,cool:0,shooting:false,wipe:false,mode:'adventure',tray:[],sel:0,boost:0,burst:0,burstT:0,combo:0,maxCombo:0,hitX:0,hitZ:0,party:0,partyR:0,partyT:0,cont:0,cntT:0,cntTo:0,cntPre:'',cntSuf:'',pendingXp:0,score:0,chain:0,clock60:60,special:false};
const aim=new THREE.Vector3(0,.2,0),start=new THREE.Vector3();

function popup(t){if(G.screen!=='play')return;const e=$('pop');e.textContent=t;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}

function resetStage(){
for(let i=0;i<bombs.length;i++){bombs[i].on=false;bombs[i].g.visible=false}
drops.life.fill(0);sparks.life.fill(0);
for(let i=0;i<drops.n;i++){m4.makeScale(0,0,0);drops.mesh.setMatrixAt(i,m4)}
for(let i=0;i<sparks.n;i++){sparks.mesh.setMatrixAt(i,m4)}
drops.mesh.instanceMatrix.needsUpdate=true;sparks.mesh.instanceMatrix.needsUpdate=true;
for(let i=0;i<rings.length;i++){rings[i].live=false;rings[i].m.visible=false}
pillar.visible=false;
buildCity(G.auto||G.shooting||G.screen==='title'?stageDef(G.stage):modeDef(G.mode,G.stage));
G.tray=def.tray.map(o=>({t:o.t,n:o.n+upOf('s')}));G.sel=0;G.boost=0;G.chain=0;G.burst=0;G.combo=0;G.maxCombo=0;G.party=0;G.cont=0;G.cntT=0;
G.left=def.bombs+upOf('b');
$('combo').classList.add('hide');
$('goal').style.left=def.goal*100+'%';G.ci=0;G.hitstop=0;G.slow=0;G.flash=0;G.fever=0;G.fevered=false;G.feverQ=0;G.finished=false;G.finaleT=0;G.overT=0;G.thrown=0;G.cool=0;G.dragging=false;G.aiming=false;
shake=0;view.zoom=0;view.zoomV=0;view.orbit=0;
aim.set(0,.2,0);
G.wipe=true;
$('result').classList.add('hide');
$('pop').classList.remove('show');
hud.dirty=true;
}

const hud={dirty:true,pct:-1,left:-1};
const pctNow=()=>C.n?paintedCount/C.n:0;
function updateHud(){
const p=Math.floor(pctNow()*100),sec=Math.ceil(G.clock60);
if(!hud.dirty&&p===hud.pct&&G.left===hud.left&&sec===hud.sec)return;
hud.dirty=false;hud.pct=p;hud.left=G.left;hud.sec=sec;
$('pct').textContent=p+'%';
$('bar').style.transform='scaleX('+p/100+')';
const left=Math.max(0,G.left),max=def?def.bombs+upOf('b'):BOMBS;
$('bombs').textContent=G.auto?'🌶️ ∞':G.mode==='time'?'⏱️ '+sec+' · 🎨 '+(G.score+paintedCount):(left>8?'🌶️ × '+left:'🌶️'.repeat(left)+'▫️'.repeat(Math.max(0,max-left)))+(G.mode==='endless'?' · 🏙️ '+G.score:'')+(def&&def.wind?' 💨':'');
$('stage').textContent=G.mode==='adventure'?WORLDS[def.w].i+' '+G.stage:modeInfo(G.mode).i+(G.mode==='quick'&&rival?' 🎯'+rival+'%':'');
$('bAuto').classList.toggle('on',G.auto);
$('tip').classList.toggle('hide',!(G.screen==='play'&&G.thrown===0&&!G.auto&&!photo&&G.stage<3&&G.mode==='adventure'));
drawTray();
$('hand2').classList.toggle('hide',$('tip').classList.contains('hide'));
}

function launchPoint(out){
out.set(-camera.projectionMatrix.elements[8],camera.aspect<1?-.56:-.7,.5).unproject(camera).sub(camera.position).normalize();
return out.multiplyScalar(fitDist*.55).add(camera.position);
}

function launch(to,r,ci,from,dur,arc,mega,kind,delay){
for(let i=0;i<bombs.length;i++){
const b=bombs[i];
if(b.on)continue;
b.on=true;b.t=0;b.dur=dur;b.from.copy(from);b.to.copy(to);b.ci=ci;b.r=r;b.arc=arc;b.mega=mega;b.kind=kind||0;b.delay=delay||0;b.vis=true;b.main=false;
b.body.material.uniforms.uC.value.copy(PALETTE[ci]);
b.g.visible=!delay;b.g.position.copy(from);b.g.scale.set(1,1,1);
return b;
}
return null;
}
const windX=()=>def&&def.wind?Math.sin(G.time*1.7)*def.wind:0;
function throwBomb(){
if(MP.hold||G.paused||G.screen!=='play'||G.finished||G.cool>0)return false;
if(!G.auto&&G.mode!=='time'&&G.left<=0)return false;
const slotT=!G.auto&&G.sel>0?G.tray[G.sel-1]:null,kind=slotT&&slotT.n>0?slotT.t:0;
launchPoint(start);
v3.copy(aim);v3.x=clamp(v3.x+windX(),-HALF+.3,HALF-.3);surfaceY(v3);
const b=launch(v3,def.r,G.ci,start,kind===2?.85:.58,kind===2?6:3.4,kind===2,kind);
if(!b)return false;
b.main=true;
if(kind){slotT.n--;bump('special',1);if(slotT.n<=0)G.sel=0}
if(!G.auto&&G.mode!=='time')G.left--;
G.ci=(G.ci+1)%PALETTE.length;
G.thrown++;G.cool=.28;
bump('throws',1);
if(G.mode==='time'&&G.thrown%5===0)addCharge(1+Math.floor(Math.random()*11),1);
hud.dirty=true;
sndThrow();
return true;
}
function sub(x,z,r,ci,from,dur,arc,delay){
v4.set(clamp(x,-HALF+.3,HALF-.3),0,clamp(z,-HALF+.3,HALF-.3));surfaceY(v4);
launch(v4,r,ci,from,dur,arc,false,-1,delay);
}
const hub=new THREE.Vector3(),prev=new THREE.Vector3();
function impact(b){
const k=b.kind,ci=b.ci,p=hub.copy(b.to);
let dx=p.x-b.from.x,dz=p.z-b.from.z;
const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
if(k<=0){blast(p,b.r,ci,b.mega,k<0);return}
if(k===1){blast(p,2.6,ci,false);for(let i=0;i<5;i++){const a=i/5*TAU;sub(p.x+Math.cos(a)*3.8,p.z+Math.sin(a)*3.8,2.1,(ci+i+1)%6,p,.42,2.4,0)}}
else if(k===2)blast(p,5.6,ci,true);
else if(k===3){blast(p,2.4,ci,false);prev.copy(p);for(let i=1;i<=6;i++){sub(p.x+dx*i*1.7,p.z+dz*i*1.7,2,ci,prev,.14,.5,(i-1)*.11);prev.copy(v4)}for(let i=1;i<=3;i++)sub(p.x-dx*i*1.7,p.z-dz*i*1.7,2,ci,p,.14,.5,i*.11)}
else if(k===4){blast(p,6,ci,true,false,3)}
else if(k===5){blast(p,2.2,ci,false);paintRect(p.x,p.z,8,1.1,ci);paintRect(p.x,p.z,1.1,8,ci);for(let i=0;i<4;i++){const a=i/4*TAU;sub(p.x+Math.cos(a)*6,p.z+Math.sin(a)*6,1.4,ci,p,.35,.6,0)}}
else if(k===6){for(let i=0;i<11;i++){const a=i*2.4,d=Math.sqrt((i+.5)/11)*5;v3.set(p.x,15,p.z);sub(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,1.8,(ci+i)%6,v3,.35,0,i*.08)}}
else if(k===7){blast(p,2.8,ci,false);prev.copy(p);for(let i=1;i<=3;i++){sub(p.x+dx*i*3.2,p.z+dz*i*3.2,2.8,(ci+i)%6,prev,.3,2.8,(i-1)*.3);prev.copy(v4)}}
else if(k===8){blast(p,2,ci,false);for(let i=1;i<=12;i++){const a=i*.9,d=i*.48;sub(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,1.8,(ci+(i>>1))%6,p,.25,1,i*.07)}}
else if(k===9){blast(p,3.4,ci,true,false,0,true)}
else if(k===10){blast(p,3.4,ci,false);sub(-p.x,-p.z,3.4,(ci+3)%6,p,.5,5,0)}
else{blast(p,5,ci,true);paintAt(p.x,p.y,p.z,5,ci,12,true);for(let i=0;i<6;i++){const a=i/6*TAU;sub(p.x+Math.cos(a)*5,p.z+Math.sin(a)*5,1.8,i,p,.4,3,.1)}}
popup(BOMB[k].i);
}
function paintRect(x,z,hx,hz,ci){
for(let i=0;i<C.n;i++){
const dx=Math.abs(C.x[i]-x),dz=Math.abs(C.z[i]-z);
if(dx>hx||dz>hz)continue;
queuePaint(i,G.clock+(dx+dz)/18,ci);
}
}
function queuePaint(i,due,ci){
if(C.due[i]<0){pending++;C.due[i]=due}else C.due[i]=Math.min(C.due[i],due);
C.next[i]=ci;
}

function paintAt(x,y,z,r,ci,speed,mix,inner,pierce){
const r2=r*r,i2=(inner||0)*(inner||0);
for(let i=0;i<C.n;i++){
const dx=C.x[i]-x,dz=C.z[i]-z,dy=pierce?0:(C.y[i]-y)*.5,d2=dx*dx+dy*dy+dz*dz;
if(d2>r2||d2<i2)continue;
if(pierce)C.pierce[i]=1;
queuePaint(i,G.clock+Math.sqrt(d2)/speed,mix?Math.floor((Math.atan2(dz,dx)/TAU+.5)*6+Math.sqrt(d2)*.6)%6:ci);
}
}
function splash(p,color,n,power){
const half=quality>1?.5:1,nd=Math.floor(n*half),r=color.r,g=color.g,b=color.b;
for(let i=0;i<nd;i++){
const a=Math.random()*TAU,s=(2+Math.random()*7)*power;
emit(drops,p.x,p.y+.3,p.z,Math.cos(a)*s,4+Math.random()*10*power,Math.sin(a)*s,.9+Math.random()*.9,.09+Math.random()*.2,22,r,g,b);
}
for(let i=0;i<nd*.7;i++){
const a=Math.random()*TAU,e=Math.random()*1.5,s=(5+Math.random()*13)*power;
emit(sparks,p.x,p.y+.4,p.z,Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s,Math.sin(a)*Math.cos(e)*s,.35+Math.random()*.55,.04+Math.random()*.09,6,r*1.15+.05,g*1.15+.05,b*1.15+.05);
}
}
let lastSplat=0;
function blast(p,r,ci,big,small,inner,pierce){
const color=PALETTE[ci];
if(G.boost>0&&!small){r*=1.35;G.boost--}
r*=1+.04*upOf('r');G.hitX=p.x;G.hitZ=p.z;
if(!small)buzz(big?45:18);
paintAt(p.x,p.y,p.z,r,ci,16,false,inner,pierce);
splash(p,color,small?22:big?90:55,big?1.25:small?.75:1);
ring(p.x,p.y+.25,p.z,r*1.25,color,.55,0);
if(!small)ring(p.x,p.y+.3,p.z,r*.8,color,.45,.08);
if(big)ring(p.x,p.y+.35,p.z,r*1.8,PALETTE[(ci+2)%6],.75,.12);
shake=Math.max(shake,big?.85:small?.25:.5);
if(!small){G.hitstop=Math.max(G.hitstop,big?.11:.065);view.zoomV=Math.min(1.8,view.zoomV+(big?1.1:.65))}
if(big)G.slow=Math.max(G.slow,.5);
G.flash=Math.max(G.flash,big?.22:small?.04:.1);
compMat.uniforms.uFC.value.copy(color).lerp(col.setRGB(1,1,1),.45);
if(!small||G.time-lastSplat>.09){lastSplat=G.time;sndSplat(big)}
for(let i=0;i<props.length;i++){
const b=props[i];
if(!b.alive||Math.hypot(b.x-p.x,b.z-p.z)>r*.8+.6)continue;
hitProp(b,ci);
}
}
function hitProp(b,ci){
const say=t=>{if(G.screen==='play'&&!photo&&!G.shooting)toast(t)};
b.alive=false;b.g.visible=false;
const at=v3.set(b.x,b.y,b.z);
if(G.screen==='play'){popup(PROPI[b.type]+'💥');floatText(b.x,b.y+1,b.z,PROPI[b.type]+' 팡!','#ffe14d');G.hitstop=Math.max(G.hitstop,.05);confetti(12,.5,.35)}
const chain=(r,d)=>{const nb=launch(at,r,(ci+1+Math.floor(Math.random()*4))%6,at,d,0,false,0);if(nb){nb.g.visible=false;nb.vis=false}G.chain++};
if(b.type==='balloon'){chain(3.8,.28);bump('balloon',1)}
else if(b.type==='barrel'){chain(3.4,.34);bump('barrel',1)}
else{
bump('gadget',1);
splash(at,PALETTE[(ci+3)%6],40,1);
ring(at.x,at.y,at.z,3,PALETTE[(ci+2)%6],.6,0);
if(b.type==='prism'){G.boost=3;say('💎 다음 폭발 3번 확대');sndArp(5,660)}
else if(b.type==='ufo'){if(G.mode!=='time'&&G.mode!=='chain')G.left+=2;else chain(4,.2);say('🪰 파리 퇴치! 양념 +2');sndArp(6,587)}
else if(b.type==='gift'){const t=1+Math.floor(Math.random()*11);addCharge(t,1);say('🎁 '+BOMB[t].i+' '+BOMB[t].n+' +1');sndArp(5,740)}
else if(b.type==='sponge'){if(data&&G.screen==='play'&&!G.auto)data.coins+=10;say('🧽 수세미 퇴치 +10🪙')}
else if(b.type==='portal'){chain(3.2,.2);const o=props.find(q=>q.alive&&q.type==='portal');if(o){const was=at.clone();o.alive=false;o.g.visible=false;at.set(o.x,o.y,o.z);chain(4,.45);ring(was.x,was.y,was.z,4,PALETTE[5],.7,0)}}
}
hud.dirty=true;
}

const spot=new THREE.Vector3(),best=new THREE.Vector3();
function findSpot(out,r,jitter){
let top=-1;
for(let x=-HALF+1;x<HALF;x+=1.5)for(let z=-HALF+1;z<HALF;z+=1.5){
let s=0;
for(let i=0;i<C.n;i++){
if(C.painted[i]||C.due[i]>=0)continue;
const dx=C.x[i]-x,dz=C.z[i]-z;
if(dx*dx+dz*dz<r*r)s++;
}
for(let k=0;k<props.length;k++){const b=props[k];if(b.alive&&b.type!=='ufo'&&Math.hypot(b.x-x,b.z-z)<r*.8)s+=b.type==='sponge'?45:b.type==='gift'||b.type==='prism'?18:28}
for(let k=0;k<bombs.length;k++){const b=bombs[k];if(b.on&&Math.hypot(b.to.x-x,b.to.z-z)<r)s*=.3}
s+=Math.random()*jitter;
if(s>top){top=s;out.set(x,0,z)}
}
surfaceY(out);
return out;
}
function surfaceY(p){
const h=heightAt(p.x,p.z);
p.y=h?h-.1:.2;
}

function startFever(){
G.fevered=true;bump('fever',1);G.fever=2.6;G.feverQ=4;G.feverT=.45;G.slow=Math.max(G.slow,.55);
popup('🔥 FEVER 🔥');
sndArp(8,392);
for(let i=0;i<6;i++)ring(0,.4,0,6+i*2.4,PALETTE[i],.9,i*.07);
}
function finale(){
G.finished=true;G.finaleT=0;
paintAt(0,0,0,40,0,11,true);
G.slow=1.3;G.hitstop=.16;G.flash=.35;shake=1;view.zoomV=2;
compMat.uniforms.uFC.value.setRGB(1,.95,1);
pillar.visible=true;
for(let i=0;i<12;i++)ring(0,.5+i*.04,0,8+i*1.7,PALETTE[i%6],1.2,i*.09);
for(let k=0;k<12;k++){const a=k/12*TAU;v3.set(Math.cos(a)*5.5,1,Math.sin(a)*5.5);splash(v3,PALETTE[k%6],36,1.2)}
for(let k=0;k<props.length;k++){if(props[k].type!=='balloon'){props[k].alive=false;props[k].g.visible=false}}
popup('💯 간이 완벽!');celebrate(3.5);confetti(140,.5,.4);buzz([60,40,60,40,120]);
sndSplat(true);sndArp(10,523);
}
