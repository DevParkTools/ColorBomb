'use strict';
const RANKS=[[0,'🫥 간이 안 된 생두부'],[30,'🧂 병원 밥 수준'],[50,'🥢 집밥 수준'],[65,'🍲 백반집 주방장'],[80,'🌶️ 줄 서는 두부집'],[92,'👑 3대째 두부 명가']];
const rankOf=pc=>{let i=RANKS.length-1;while(pc<RANKS[i][0])i--;return i};
const QUICK={k:'quick',i:'🌶️',n:'3발 도전'};
const modeInfo=k=>k==='quick'?QUICK:MODES.find(o=>o.k===k);
const qs=new URLSearchParams(location.search),qc=Number(qs.get('c')),qd=Number(qs.get('d'));
const rival=Number.isInteger(qc)&&qc>0&&qc<=100?qc:0;
const rivalDay=rival&&Number.isInteger(qd)&&qd>20260000&&qd<21000000?qd:0;
let quickDay=0,quickPc=0,beaten=false;
function startQuick(){slot=-1;data=null;G.auto=false;quickDay=rivalDay||today();beaten=false;G.ci=0;G.screen='menu';startRun('quick')}
function starsFor(p){return p>=1?3:p>=Math.max(.88,def.goal+.1)?2:p>=def.goal?1:0}
let cardBlob=null,cardURL='';
function endStage(){
if(MP.on)return;
const p=pctNow(),pc=Math.floor(p*100);
let s=starsFor(p),clear=s>0,head='',sub='',coins=0;
bump('cells',G.mode==='time'?0:paintedCount);
if(pc>=100)bump('full',1);
if(G.mode==='adventure'){
const m=missionOf(G.stage),done=clear&&m.ok();
sub=m.i+' '+m.t+(done?' ✅':' ⬜');
if(data){
data.best=Math.max(data.best,pc);
if(clear){
coins=20+s*15+(def.boss&&!data.boss[def.w]?100:0);
data.stage=Math.max(data.stage,Math.min(100,G.stage+1));
data.stars[G.stage]=Math.max(data.stars[G.stage]||0,s);
bump('clears',1);
if(def.boss){if(!data.boss[def.w])bump('bosses',1);data.boss[def.w]=1}
if(done&&!data.mis[G.stage]){data.mis[G.stage]=1;coins+=30;bump('missions',1)}
}
}
head=pc+'%';
}else if(G.mode==='time'){
const total=G.score+paintedCount;
bump('cells',total);bump('ta',total,true);
coins=Math.floor(total/40);s=total>=3000?3:total>=1800?2:total>=800?1:0;
head=total+'모';sub='최고 '+(data?Math.max(data.stat.ta||0,total):total);clear=false;
}else if(G.mode==='endless'){
bump('endless',G.score,true);
coins=G.score*25;s=Math.min(3,Math.floor(G.score/2));
head=G.score+'도시';sub='최고 '+(data?data.stat.endless||0:G.score);clear=false;
}else if(G.mode==='daily'){
if(data){const t=today();if(data.day!==t){data.day=t;data.dayBest=0;if(clear){coins=80;bump('daily',1)}}data.dayBest=Math.max(data.dayBest,pc);sub='오늘 최고 '+data.dayBest+'%'}
head=pc+'%';clear=false;
}else if(G.mode==='quick'){
quickPc=pc;clear=false;s=pc>=80?3:pc>=65?2:pc>=45?1:0;
head=pc+'%';sub=RANKS[rankOf(pc)][1];
}else{
bump('chain',pc,true);
coins=Math.floor(pc/3);s=pc>=90?3:pc>=65?2:pc>=40?1:0;
head=pc+'%';sub='💥 '+G.chain+' 연쇄';clear=false;
}
let rec=false,chestOk=false;
if(data){
coins=Math.round(coins*(1+.1*upOf('c')));
if(G.mode==='quick')coins=0;
const key=G.mode==='adventure'?'a'+G.stage:G.mode,val=G.mode==='time'?G.score+paintedCount:G.mode==='endless'?G.score:pc;
data.rec=data.rec||{};
rec=data.rec[key]>0&&val>data.rec[key];
data.rec[key]=Math.max(data.rec[key]||0,val);
if(clear&&G.mode==='adventure'){data.clearN++;chestOk=true}
data.coins+=coins;checkAwards();
}
G.screen='result';
$('stars').textContent='⭐'.repeat(s)+'☆'.repeat(3-s);
$('score').textContent=(s?'':'😵 ')+head;
$('mission').textContent=sub+(coins?'  +'+coins+'🪙':'');
$('bNext').classList.toggle('hide',!(clear&&G.stage<100));
$('result').classList.remove('hide');
$('tip').classList.add('hide');
drawTray();
makeCard(head,s);
resultFx(s,clear,rec,coins,chestOk);
quickResult(pc);
if(s)sndArp(6,440);else tone(220,.5,'sawtooth',.12,0,80);
}
function quickResult(pc){
const q=G.mode==='quick';
$('bShare').textContent=q?'🔗 도전장':'📤 공유';
if(!q)return;
const e=$('near'),next=RANKS[rankOf(pc)+1];
e.classList.remove('hide');
if(rival)e.textContent=pc>rival?'🏆 친구('+rival+'%) 이겼다!':pc===rival?'🤝 친구와 동점! 한 번 더?':'😱 친구까지 '+(rival-pc)+'% 남았어요';
else e.textContent=next?'⬆️ '+(next[0]-pc)+'%만 더 → '+next[1]:'🫡 더 간할 곳이 없어요';
if(rival&&pc>rival||pc>=80){celebrate(3);confetti(110,.5,.35)}
}
function makeCard(p,s){
G.wipe=true;
render(0);
const c=document.createElement('canvas');c.width=c.height=1080;
const x=c.getContext('2d'),side=Math.min(canvas.width,canvas.height);
x.drawImage(canvas,(canvas.width-side)/2,(canvas.height-side)/2,side,side,0,0,1080,1080);
let g=x.createLinearGradient(0,0,0,1080);
g.addColorStop(0,'rgba(10,6,32,.85)');g.addColorStop(.3,'rgba(10,6,32,0)');g.addColorStop(.62,'rgba(10,6,32,0)');g.addColorStop(1,'rgba(10,6,32,.94)');
x.fillStyle=g;x.fillRect(0,0,1080,1080);
x.textAlign='center';x.fillStyle='#fff';x.shadowColor='#000';x.shadowBlur=18;
const f=(n)=>'900 '+n+'px Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
x.font=f(68);x.fillText('두부 도시 양념 폭격',540,110);
x.font=f(36);x.fillText(G.mode==='adventure'?WORLDS[def.w].i+' '+WORLDS[def.w].n+' · 스테이지 '+G.stage:modeInfo(G.mode).n,540,170);
x.font=f(170);x.fillText(p,540,900);
x.font=f(62);x.fillText('⭐'.repeat(s)+'☆'.repeat(3-s),540,972);
x.font=f(40);x.fillText(G.mode==='quick'?RANKS[rankOf(quickPc)][1]+'':'도시 전체가 두부였습니다',540,1040);
$('card').src=c.toDataURL('image/jpeg',.9);
c.toBlob(b=>{cardBlob=b},'image/png');
}
function download(blob,name){
const u=URL.createObjectURL(blob),a=document.createElement('a');
a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
setTimeout(()=>URL.revokeObjectURL(u),4000);
}
