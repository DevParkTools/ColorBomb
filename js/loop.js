'use strict';
function update(rdt){
G.time+=rdt;
skyMat.uniforms.uTime.value=G.time;
if(G.paused)return 0;
let dt=rdt;
if(G.hitstop>0){G.hitstop-=rdt;dt=0}
else if(G.slow>0){G.slow-=rdt;dt=rdt*.35}
G.clock+=dt;
G.flash=Math.max(0,G.flash-rdt*1.8);
shake=Math.max(0,shake-rdt*2.4);
view.zoomV+=(-view.zoom*90-view.zoomV*11)*rdt;
view.zoom=clamp(view.zoom+view.zoomV*rdt,-.08,.1);
if(G.screen==='play'&&!G.finished)moveAim(rdt);
if(G.screen==='play'&&G.auto&&!G.shooting)updateAuto(rdt);
if(G.screen==='title'||G.screen==='slots'||G.screen==='menu'){
view.orbit=Math.sin(G.time*.18)*.5;fit();
G.autoT-=dt;
if(G.autoT<=0){
G.autoT=1.1;
if(pctNow()>.9){buildCity(stageDef(1+Math.floor(Math.random()*99)))}
else{findSpot(spot,3,12);launch(spot,3.2,G.ci,v1.set((Math.random()-.5)*14,14,8),.8,2,false);G.ci=(G.ci+1)%6}
}
}
if(G.cool>0)G.cool-=rdt;
for(let i=0;i<bombs.length;i++){
const b=bombs[i];
if(!b.on){if(dt>0)sauce.fade(i);continue}
if(b.delay>0){b.delay-=dt;if(b.delay<=0)b.g.visible=true;continue}
b.t+=dt/b.dur;
const t=Math.min(1,b.t),g=b.g;
v1.copy(g.position);
g.position.lerpVectors(b.from,b.to,t);
g.position.y+=Math.sin(t*Math.PI)*b.arc;
v2.subVectors(g.position,v1);
const len=v2.length(),size=b.kind<0?.55:b.kind===2?1.8:1;
if(len>.001){g.quaternion.setFromUnitVectors(UP,v2.multiplyScalar(1/len));const st=1+Math.min(.55,len*.55);g.scale.set(size/Math.sqrt(st),size*st,size/Math.sqrt(st))}
if(g.visible&&dt>0){const c=trailColor(PALETTE[b.ci]);sauce.color(i,Math.min(1,c.r),Math.min(1,c.g),Math.min(1,c.b));sauce.size(i,.34*size);if(b.t<.06)sauce.clear(i);sauce.push(i,g.position.x,g.position.y,g.position.z)}
if(g.visible&&dt>0&&quality<3&&(b.kind>=0||i%2===0))for(let k=0;k<(b.kind<0?1:2);k++){const color=trailColor(PALETTE[b.ci]);emit(sparks,g.position.x+(Math.random()-.5)*.3,g.position.y+(Math.random()-.5)*.3,g.position.z+(Math.random()-.5)*.3,0,0,0,.32,.13,0,color.r*.8,color.g*.8,color.b*.8)}
if(b.t>=1){
b.on=false;g.visible=false;
impact(b);
}
}
if(G.fever>0){
G.fever-=dt;
if(G.feverQ>0){
G.feverT-=dt;
if(G.feverT<=0){
G.feverT=.24;G.feverQ--;
findSpot(spot,2.4,5);
launch(spot,2.2,(G.feverQ+G.ci)%6,v1.set(spot.x*.4,15,spot.z*.4-2),.5,.5,false);
}
}
}
sauce.flush(camera);
let waved=0;
for(let i=0;i<C.n;i++){
if(C.due[i]>=0&&G.clock>=C.due[i]){
C.due[i]=-1;pending--;
if(C.shield[i]){
C.shield[i]=0;
if(!C.pierce[i]){setColor(i,C.shade[i]*1.32,C.shade[i]*1.21,C.shade[i]*.93);C.vel[i]=7;C.glow[i]=.5;continue}
}
C.pierce[i]=0;
if(!C.painted[i]){C.painted[i]=1;paintedCount++}
const ci=C.next[i],p=PALETTE[ci],k=C.b[i]?.98:.9;
C.ci[i]=ci;
setColor(i,p.r*k+.03,p.g*k+.03,p.b*k+.03);
C.glow[i]=1;C.vel[i]=9;waved++;G.burst++;G.burstT=.3;
if(quality<2&&Math.random()<.07)emit(sparks,C.x[i],C.y[i]+.7,C.z[i],0,2+Math.random()*3,0,.6,.06,0,p.r*1.5,p.g*1.5,p.b*1.5);
}
if(C.glow[i]>0||C.pop[i]!==0||C.vel[i]!==0){
C.glow[i]=Math.max(0,C.glow[i]-rdt*1.9);
if(dt>0){
C.vel[i]+=(-C.pop[i]*190-C.vel[i]*11)*dt;
C.pop[i]+=C.vel[i]*dt;
if(Math.abs(C.pop[i])<.004&&Math.abs(C.vel[i])<.06){C.pop[i]=0;C.vel[i]=0}
}
aInfo.array[i*2]=C.glow[i];aInfo.needsUpdate=true;
setMatrix(i);
}
}
if(waved&&G.clock-lastNote>.07){lastNote=G.clock;tone(523*Math.pow(2,[0,2,4,7,9,12][Math.floor(Math.random()*6)]/12),.16,'sine',.07)}
if(G.burst&&!G.finished){G.burstT-=dt;if(G.burstT<=0&&G.screen==='play')endBurst()}
updateParty(rdt);
$('edge').classList.toggle('hide',!(G.fever>0&&G.screen==='play'&&!photo&&opt.flash));
updateProps(dt);
updatePool(drops,dt);
updatePool(sparks,dt);
for(let i=0;i<rings.length;i++){
const o=rings[i];
if(!o.live)continue;
if(o.delay>0){o.delay-=dt;continue}
o.t+=dt/o.dur;
if(o.t>=1){o.live=false;o.m.visible=false;continue}
o.m.visible=true;
const s=o.r*(1-Math.pow(1-o.t,3));
o.m.scale.set(s,1,s);
o.m.material.opacity=(1-o.t)*.55;
}
if(G.finished){
G.finaleT+=dt;
const a=Math.max(0,1-G.finaleT/3.2);
pillar.material.uniforms.uA.value=a;
pillar.visible=a>0;
pillar.scale.set(1+G.finaleT*1.6,1,1+G.finaleT*1.6);
if(G.finaleT<2.4&&Math.random()<dt*9){v3.set((Math.random()-.5)*14,4+Math.random()*5,(Math.random()-.5)*14);splash(v3,PALETTE[Math.floor(Math.random()*6)],26,.8);noise(.2,3000,300,.16)}
}
if(G.screen==='play'&&!G.shooting){
let flying=0;
for(let i=0;i<bombs.length;i++)if(bombs[i].on)flying++;
const p=pctNow(),idle=!flying&&!pending&&G.feverQ<=0,adv=!G.auto;
if(!G.finished&&!G.fevered&&adv&&p>=.5&&G.mode!=='time')startFever();
if(adv&&G.mode==='quick'&&rival&&!beaten&&Math.floor(p*100)>rival){beaten=true;popup('😎 친구 돌파!');sndArp(8,587);confetti(80,.5,.4);buzz(40)}
if(adv&&G.mode==='time'){
if(!G.paused&&!MP.on)G.clock60=Math.max(0,G.clock60-rdt);
if(G.clock60<=0){if(idle)endStage()}
else if(p>=.85&&idle){G.score+=paintedCount;popup('🧈 ✨');sndArp(8,523);nextCity()}
}else if(adv&&G.mode==='endless'){
if(idle&&(p>=.88||G.left<=0&&p>=.75)){G.overT+=rdt;if(G.overT>.6){G.score++;bump('cells',paintedCount);popup('🏙️ '+G.score+' ✅');sndArp(8,523);nextCity()}}
else if(idle&&G.left<=0){G.overT+=rdt;if(G.overT>.5)endStage()}
else G.overT=0;
}else if(adv){
if(!G.finished&&p>=AUTOFULL&&!flying&&G.feverQ<=0&&G.mode!=='chain')finale();
if(!flying&&!pending&&G.feverQ<=0&&((G.finished&&G.finaleT>2)||(!G.finished&&G.left<=0&&(p<AUTOFULL||G.mode==='chain')))){
G.overT+=rdt;
if(G.overT>(G.finished||p>=def.goal?.7:.25))endStage();
}
}
if(G.screen==='play')updateHud();
}
return dt;
}

function drawAim(){
const show=G.screen==='play'&&!G.auto&&!G.finished&&!photo&&(G.left>0||G.mode==='time');
reticle.visible=reticle2.visible=dots.visible=show;
hand.g.visible=show&&G.cool<=0;
if(!show)return;
const color=PALETTE[G.ci],kind=G.sel&&G.tray[G.sel-1]?G.tray[G.sel-1].t:0,s=(kind===2||kind===4?5.6:kind===5?7:def.r)*(G.aiming?1:.92)+Math.sin(G.time*7)*.12;
v3.copy(aim);v3.x=clamp(v3.x+windX(),-HALF+.3,HALF-.3);surfaceY(v3);
reticle.position.set(v3.x,v3.y+.2,v3.z);reticle.scale.set(s,1,s);
reticle.material.color.copy(color);reticle.material.opacity=.8;
reticle2.position.copy(reticle.position);reticle2.scale.set(.6,1,.6);
reticle2.material=reticle.material;
launchPoint(start);
hand.g.position.copy(start);
const sq=G.aiming?Math.sin(G.time*22)*.08+.16:Math.sin(G.time*4)*.05;
hand.g.scale.set(1.25*(1+sq),1.25*(1-sq),1.25*(1+sq));
hand.g.quaternion.copy(camera.quaternion);
hand.body.material.uniforms.uC.value.copy(color);
dots.material.color.copy(trailColor(color));
for(let i=0;i<22;i++){
const t=((i+(G.time*3)%1)/22);
v1.lerpVectors(start,v3,t);v1.y+=Math.sin(t*Math.PI)*3.4;
sc.setScalar(.5+t*.7);
m4.compose(v1,q0,sc);
dots.setMatrixAt(i,m4);
}
dots.instanceMatrix.needsUpdate=true;
}

function render(dt){
placeCamera(G.time);
drawAim();
compMat.uniforms.uFlash.value=opt.flash?G.flash*.15:0;
gfx.blur=Math.min(.5,G.flash*.45+(G.fever>0?.15:0));gfx.before(sceneRT);
renderer.setRenderTarget(sceneRT);
renderer.render(scene,camera);
gfx.after(sceneRT);
if(opt.bloom){
brightMat.uniforms.tS.value=sceneRT.texture;
brightMat.uniforms.tP.value=trail[trailI].texture;
brightMat.uniforms.uDecay.value=G.wipe||quality>=3?0:(dt>0?.8:.86);
G.wipe=false;
trailI^=1;
pass(brightMat,trail[trailI]);
let src=trail[trailI];
for(let i=0;i<3;i++){
const a=lv[i*2],b=lv[i*2+1];
blurMat.uniforms.tS.value=src.texture;blurMat.uniforms.uD.value.set(1/a.width,0);pass(blurMat,a);
blurMat.uniforms.tS.value=a.texture;blurMat.uniforms.uD.value.set(0,1/b.height);pass(blurMat,b);
src=b;
}
}
compMat.uniforms.tS.value=sceneRT.texture;
compMat.uniforms.tA.value=lv[1].texture;
compMat.uniforms.tB.value=lv[3].texture;
compMat.uniforms.tC.value=lv[5].texture;
compMat.uniforms.uBloom.value=opt.bloom?(opt.flash?.28:.18):0;
pass(compMat,null);
}

let last=performance.now(),frozen=false;
function frame(now){
requestAnimationFrame(frame);
const raw=(now-last)/1000;last=now;
if(frozen||G.shooting)return;
const rdt=Math.min(.05,Math.max(0,raw));
updateFx(rdt);
const dt=MP.hold?0:update(rdt);
render(dt);
if(!photo)GFX.tick(raw);
}
