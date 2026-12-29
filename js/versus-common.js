'use strict';
const quitBtn=document.createElement('button');
let quitT=0;
quitBtn.id='bQuit';quitBtn.type='button';quitBtn.textContent='나가기';
quitBtn.addEventListener('click',e=>{
e.stopPropagation();
if(!quitT){quitBtn.textContent='한 번 더 누르면 포기';quitT=setTimeout(()=>{quitT=0;quitBtn.textContent='나가기';},2200);return;}
clearTimeout(quitT);quitT=0;quitBtn.textContent='나가기';
if(MP.match)MP.match.quit();
});
document.body.appendChild(quitBtn);
const aiTune=(()=>{
const key='dpAi:'+location.pathname.replace(/index\.html$/,'');
let v=[1,1,1];
try{const s=JSON.parse(localStorage.getItem(key));if(Array.isArray(s)&&s.length===3&&s.every(n=>n>=.4&&n<=2))v=s}catch(e){}
return{
of:m=>v[m.level]||1,
end(r,m){
if(!m.ai||typeof r.win!=='boolean')return;
v[m.level]=Math.min(2,Math.max(.4,(v[m.level]||1)*(r.win?1.15:.85)));
try{localStorage.setItem(key,JSON.stringify(v))}catch(e){}
}};
})();
function versusOn(m){if(m.ai&&!m.ai.tuned){m.ai.tuned=true;m.ai.target*=aiTune.of(m)}MP.on=true;MP.hold=true;MP.match=m;document.body.classList.add('versus');}
function versusOff(){MP.on=MP.hold=false;MP.match=null;document.body.classList.remove('versus');}
