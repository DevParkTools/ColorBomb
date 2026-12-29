'use strict';
let menuView='lobby',mapWorld=0;
const btn=(act,arg,html,cls,off)=>'<button class="'+(cls||'btn')+'" data-a="'+act+'" data-v="'+arg+'"'+(off?' disabled':'')+'>'+html+'</button>';
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const VIEWS={
quests(){
const q=quests(),all=q.every(x=>x.o.got);
return'<div>🎯 오늘의 미션</div><div class="list">'+q.map((x,i)=>'<div class="line"><b>'+x.i+'</b><span>'+x.n+' '+x.v+'/'+x.max+'<i style="--p:'+x.v/x.max*100+'%"></i></span>'+(x.o.got?'✅':btn('claim',i,'🪙80','btn'+(x.done?' pulse':''),!x.done))+'</div>').join('')+'</div>'
+(all&&!data.dq.all?btn('allclaim','','🎁 전부 완료 황금 상자','big pulse'):'<small>'+(data.dq.all?'내일 새 미션이 열려요':'3개를 다 하면 황금 상자')+'</small>')+btn('view','lobby','⬅️');
},
wheel(){
return'<div>🎡 행운의 룰렛</div><div class="chip">🪙 '+data.coins+'</div><div class="wheelwrap"><div class="pin">🔻</div><div id="wheel" style="transform:rotate('+data.turn+'deg)">'+WHEEL.map((w,i)=>'<span style="transform:rotate('+(i*45+22.5)+'deg) translateY(calc(min(68vw,42vh,260px) * -.34))">'+w[0]+'</span>').join('')+'</div></div>'+btn('spin','',data.wheel!==today()?'무료 돌리기':'🪙100 돌리기','big')+btn('view','lobby','⬅️');
},
upgrade(){
return'<div>⬆️ 강화</div><div class="chip">🪙 '+data.coins+'</div><div class="list">'+UPG.map((u,i)=>{const l=data.up[u.k]||0;return'<div class="line"><b>'+u.i+'</b><span>'+u.n+' Lv.'+l+'/'+u.max+'<br><small>'+u.d+'</small><i style="--p:'+l/u.max*100+'%"></i></span>'+(l>=u.max?'MAX':btn('up',i,'🪙'+u.c(l),'btn',data.coins<u.c(l)))+'</div>'}).join('')+'</div><small>오늘의 도시·한 방 연쇄에는 적용되지 않아요</small>'+btn('view','lobby','⬅️');
},
lobby(){
const d=data,w=WORLDS[Math.floor((Math.min(100,d.stage)-1)/10)];
const sc=starChests(),cl=claimable();
return'<div class="chip">Lv.'+d.lv+' · 🪙 '+d.coins+' · ⭐ '+starSum(d)+'/300'+(d.streak>1?' · 🔥'+d.streak+'일':'')+'</div><div class="xp" style="--p:'+Math.floor(d.xp/needXp(d.lv)*100)+'%"></div>'
+(d.box>0?btn('box','','🎁 안 연 상자 '+d.box+'개','big pulse'):'')
+(sc>0?btn('starchest','','🌟 별 상자 열기 ('+sc+')','big pulse'):'<small>🌟 별 상자까지 ⭐'+(12-starSum(d)%12)+'</small>')
+btn('play',Math.min(100,d.stage),'▶ '+w.i+' 스테이지 '+Math.min(100,d.stage),'big')
+btn('view','map','🗺️ 모험 지도 · 10월드 100스테이지','btn wide')
+'<div class="grid two">'+MODES.map(m=>btn('mode',m.k,'<b>'+m.i+'</b>'+m.n+'<small>'+m.d+'</small>','tile')).join('')+'</div>'
+'<div class="grid three">'+btn('view','quests','🎯 오늘 미션','btn'+(cl?' dot':''))+btn('view','wheel','🎡 룰렛','btn'+(d.wheel!==today()?' dot':''))+btn('view','upgrade','⬆️ 강화')+'</div>'
+'<div class="row">'+btn('view','shop','🎨 상점')+btn('view','album','📖 도감')+btn('view','awards','🏆 업적')+btn('set','','⚙️')+btn('title','','🏠')+'</div>';
},
map(){
const w=WORLDS[mapWorld],open=data.stage;
let h='<div class="row">'+btn('world',(mapWorld+9)%10,'◀')+'<div class="chip">'+w.i+' '+w.n+' ('+(mapWorld+1)+'/10)</div>'+btn('world',(mapWorld+1)%10,'▶')+'</div><div class="grid five">';
for(let k=1;k<=10;k++){
const n=mapWorld*10+k,lock=n>open,s=data.stars[n]||0,d=stageDef(n);
const ic=[...new Set(d.props.map(p=>PROPI[p]))].join('')+(d.shield?PROPI.shield:'')+(d.wind?PROPI.wind:'');
h+=btn('play',n,(lock?'🔒':k===10?w.mi:'<b>'+n+'</b>')+'<small>'+(lock?n:'⭐'.repeat(s)||ic)+(data.mis[n]?'🎯':'')+'</small>','tile',lock);
}
return h+'</div>'+btn('view','lobby','⬅️');
},
shop(){
const grid=(list,kind,cur)=>'<div class="grid four">'+list.map((s,i)=>btn('buy',kind+i,'<b>'+s.i+'</b>'+s.n+'<small>'+(data.own[kind+i]?cur===i?'✅':'보유':'🪙'+s.c)+'</small>','tile'+(cur===i?' on':''))).join('')+'</div>';
return'<div class="chip">🪙 '+data.coins+'</div><div>💣 양념통 모양</div>'+grid(SHAPES,'s',data.shape)+'<div>✨ 꼬리 효과</div>'+grid(TRAILS,'t',data.trail)+btn('view','lobby','⬅️');
},
album(){
return'<div>📖 랜드마크 도감</div><div class="grid five">'+WORLDS.map((w,i)=>'<div class="tile'+(data.boss[i]?' on':' dim')+'"><b>'+(data.boss[i]?w.mi:'❔')+'</b><small>'+(data.boss[i]?w.mn:'스테이지 '+(i*10+10))+'</small></div>').join('')+'</div><div>💣 폭탄 도감</div><div class="grid four">'+BOMB.map((b,i)=>{const got=i===0||data.stage>=(i===1?4:i===11?30:(i-1)*10+1);return'<div class="tile'+(got?'':' dim')+'"><b>'+(got?b.i:'🔒')+'</b><small>'+b.n+'</small></div>'}).join('')+'</div>'+btn('view','lobby','⬅️');
},
awards(){
return'<div>🏆 업적</div><div class="list">'+AWARDS.map(([k,icon,name,th])=>{const t=data.got[k]||0,v=data.stat[k]||0,n=th[Math.min(t,th.length-1)];return'<div class="line"><b>'+icon+'</b><span>'+name+'<i style="--p:'+Math.min(100,v/n*100)+'%"></i></span><small>'+'★'.repeat(t)+'☆'.repeat(th.length-t)+'<br>'+Math.min(v,n)+'/'+n+'</small></div>'}).join('')+'</div>'+btn('view','lobby','⬅️');
}
};
function openMenu(v){
menuView=v||'lobby';
if(!data){setScreen('title');return}
setScreen('menu');
$('menuBox').innerHTML=VIEWS[menuView]();
$('menu').scrollTop=0;
}
$('menu').addEventListener('click',e=>{
const b=e.target.closest('button[data-a]');
if(!b||b.disabled||spinning)return;
const a=b.dataset.a,v=b.dataset.v;
if(a==='view'){if(v==='map')mapWorld=Math.floor((Math.min(100,data.stage)-1)/10);openMenu(v)}
else if(a==='world'){mapWorld=+v;openMenu('map')}
else if(a==='play')startRun('adventure',+v);
else if(a==='mode')startRun(v);
else if(a==='set')openSet();
else if(a==='spin')spin();
else if(a==='claim'){const x=quests()[+v];if(x.done&&!x.o.got){x.o.got=1;reward(80);sndArp(6,660);confetti(50,.5,.5);openMenu('quests')}}
else if(a==='allclaim'){if(!data.dq.all&&quests().every(x=>x.o.got)){data.dq.all=1;openChest(true,()=>openMenu('quests'))}}
else if(a==='box'){if(data.box>0)openChest(false,()=>openMenu('lobby'),true)}
else if(a==='starchest'){if(starChests()>0){data.starGot++;openChest(true,()=>openMenu('lobby'))}}
else if(a==='up'){const u=UPG[+v],l=data.up[u.k]||0;if(l<u.max&&data.coins>=u.c(l)){data.coins-=u.c(l);data.up[u.k]=l+1;save();sndArp(8,440);confetti(40,.5,.5);buzz(30);openMenu('upgrade')}}
else if(a==='title'){data=null;slot=-1;setScreen('title')}
else if(a==='buy'){
const kind=v[0],i=+v.slice(1),item=(kind==='s'?SHAPES:TRAILS)[i];
if(!data.own[v]){if(data.coins<item.c){toast('🪙 부족해요');return}data.coins-=item.c;data.own[v]=1;sndArp(6,523)}
data[kind==='s'?'shape':'trail']=i;
save();applySkin();openMenu('shop');
}
});
function modeDef(mode,n){
if(MP.on&&!MP.deep){MP.deep=true;try{return DPMulti.withSeed(MP.match.seed+MP.city++,()=>modeDef(mode,n))}finally{MP.deep=false}}
if(mode==='quick'){const d=stageDef(11+quickDay%89);d.n=quickDay%100000;d.layout=quickDay%10;d.boss=false;d.props=['balloon','balloon','balloon','barrel','barrel'];d.shield=false;d.wind=0;d.tray=[];d.bombs=3;d.r=3.5;d.goal=rival?rival/100:.8;return d}
if(mode==='adventure'){const d=stageDef(n);if(n===2)d.tray=[{t:1,n:1}];if(n===3)d.tray=[{t:11,n:1}];return d}
if(mode==='daily'){const t=today(),d=stageDef(11+t%89);d.n=t%100000;d.tray=[{t:1+t%10,n:2},{t:1+(t+4)%10,n:1}];d.bombs=6;return d}
if(mode==='chain'){const d=stageDef(1+Math.floor(Math.random()*99));d.layout=d.w*3%10;d.boss=false;d.props=['balloon','balloon','balloon','balloon','barrel','barrel','barrel','barrel','barrel','barrel','portal','portal','prism'];d.shield=false;d.wind=0;d.tray=[{t:1,n:1},{t:8,n:1},{t:3,n:1}];d.bombs=1;return d}
const d=stageDef(1+Math.floor(Math.random()*99));
d.boss=false;d.layout=Math.floor(Math.random()*10);d.bombs=6;
d.tray=[{t:1+Math.floor(Math.random()*10),n:1},{t:1+Math.floor(Math.random()*10),n:1}];
if(mode==='time'){d.props=d.props.filter(p=>p!=='sponge');d.shield=false}
return d;
}
function startRun(mode,n){
flushXp();
G.mode=mode;
if(mode==='adventure')G.stage=n;
G.score=0;G.chain=0;G.clock60=60;
resetStage();setScreen('play');applySkin();
if(mode==='adventure')popup(def.boss?WORLDS[def.w].mi+' '+WORLDS[def.w].mn:WORLDS[def.w].i+' '+G.stage);
else if(mode==='quick')popup(rival?'🎯 '+rival+'% 넘기':'🌶️ 딱 3발!');
else{const m=modeInfo(mode);popup(m.i+' '+m.n)}
}
function nextCity(){
const keep=G.left,score=G.score,clock=G.clock60,tray=G.tray.map(o=>({t:o.t,n:o.n})),chain=G.chain;
resetStage();
G.score=score;G.clock60=clock;G.chain=chain;
for(const o of tray)addCharge(o.t,o.n);
if(G.mode==='endless')G.left=keep+3;
G.wipe=true;hud.dirty=true;
}
function addCharge(t,n){
const o=G.tray.find(x=>x.t===t);
if(o)o.n+=n;else if(G.tray.length<4)G.tray.push({t,n});else G.tray[G.tray.length-1]={t,n};
hud.dirty=true;
}
function drawTray(){
const show=G.screen==='play'&&!G.auto&&!photo&&G.tray.length>0;
$('tray').classList.toggle('hide',!show);
if(!show)return;
$('tray').innerHTML=[{t:0,n:-1}].concat(G.tray).map((o,i)=>'<button data-i="'+i+'" class="'+(G.sel===i?'on':'')+(o.n===0?' dim':'')+'">'+BOMB[o.t].i+'<small>'+(o.n<0?'':o.n)+'</small></button>').join('');
}
function selectBomb(i){
if(i>0&&(!G.tray[i-1]||G.tray[i-1].n<=0))return;
G.sel=i;hud.dirty=true;
if(G.screen==='play')toast(BOMB[i?G.tray[i-1].t:0].i+' '+BOMB[i?G.tray[i-1].t:0].n);
tone(660,.1,'triangle',.12);
}
$('tray').addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-i]');if(b){e.preventDefault();audioInit();selectBomb(+b.dataset.i)}});
