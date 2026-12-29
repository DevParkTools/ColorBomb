'use strict';
function washCells(n){
let best=-1;
for(let k=0;k<12;k++){const i=Math.floor(Math.random()*C.n);if(C.painted[i]){best=i;break}}
if(best<0)return;
const x=C.x[best],z=C.z[best],r2=(2.2+n*.5)**2;
for(let i=0;i<C.n;i++){
const dx=C.x[i]-x,dz=C.z[i]-z;
if(!C.painted[i]||dx*dx+dz*dz>r2)continue;
const t=WORLDS[def.w].tint;
C.painted[i]=0;paintedCount--;C.due[i]=-1;C.glow[i]=0;C.vel[i]=5;
setColor(i,C.shade[i]*t[0],C.shade[i]*t[1],C.shade[i]*t[2]);
}
ring(x,.6,z,7,col.setRGB(.7,.9,1),.7,0);shake=Math.max(shake,.5);noise(.4,1800,500,.3);hud.dirty=true;
}
const versus=DPMulti.setup({
game:'ColorBomb',title:'간 맞추기 대결',desc:'60초 동안 같은 두부 도시에 양념을 더 많이 묻히면 이깁니다. 500모마다 상대 도시를 물로 헹굽니다.',
rule:'score',time:60,unit:'모',aiScore:[450,850,1500],aiStep:7,attackEvery:500,attackText:'상대가 도시를 헹궜습니다',
theme:{accent:'#d8241a',accentInk:'#fff6e2',bg:'#fff6e2',ink:'#2e1710',line:'#2e1710'},
onPrepare(m){versusOn(m);MP.city=0;slot=-1;data=null;G.auto=false;G.paused=false;G.ci=0;G.screen='menu';startRun('time');G.clock60=60},
onStart(){MP.hold=false},
getScore:()=>G.score+paintedCount,
onAttack(n){washCells(n)},
onEnd(r,m){aiTune.end(r,m);MP.hold=true},
onExit(){versusOff();G.auto=false;G.mode='adventure';G.stage=1;resetStage();setScreen('title')}
});
$('bVersus').onclick=()=>versus.open();
