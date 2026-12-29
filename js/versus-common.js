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
function versusOn(m){MP.on=true;MP.hold=true;MP.match=m;document.body.classList.add('versus');}
function versusOff(){MP.on=MP.hold=false;MP.match=null;document.body.classList.remove('versus');}
