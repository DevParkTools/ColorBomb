'use strict';
const saveOpt=()=>store.set('cb_opt',opt);
CTRL.wrap('tone',3);CTRL.wrap('noise',3);CTRL.music('bgm');
CTRL.seedAudio(!opt.music,false);opt.music=true;
CTRL.ping=()=>{audioInit();tone(880,.2,'triangle',.25)};
CTRL.attach('stick','fire','tray');
DPSettings.setup({
theme:{bg:'#fff6e2',text:'#2e1710',accent:'#ffc21c',accentText:'#2e1710',line:'#2e1710',off:'#d3c3a8'},
onOpen(){G.paused=true;keys.clear();jx=jy=0;G.aiming=false;dragId=-1},
onClose(){G.paused=false},
rows:[
...CTRL.sound(()=>opt.sound,v=>{opt.sound=v;saveOpt();audioInit();if(master)master.gain.value=v?.8:0}),
optFlag('screen','화면 흔들림',opt,'shake',saveOpt),
optFlag('screen','번쩍임',opt,'flash',saveOpt),
optFlag('screen','빛 번짐',opt,'bloom',saveOpt),
optFlag('screen','특수 효과',GX,'on',GX.save,'그림자, 구름, 속도감 효과입니다. 화면이 끊기면 꺼 주세요'),
...CTRL.rows({sens:'조준 속도'}),
optFlag('control','진동',opt,'vib',saveOpt),
{tab:'control',type:'note',label:'조작 방법',hint:'화면을 누른 채 조준하고 손을 떼면 던집니다. 조이스틱과 던지기 버튼으로도 됩니다. PC는 마우스 클릭 또는 방향키와 Space입니다.'},
optGo('다시 하기','다시',retry,()=>G.screen==='play'&&!G.auto),
optGo('로비로 돌아가기','나가기',home,()=>G.screen==='play'),
optGo('게시물 8장 저장','저장',shoot)
]
});
