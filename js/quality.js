'use strict';
const GFX=(()=>{
const STEPS=[[2.5,9e6,0],[2,5.5e6,0],[1.65,3.8e6,0],[1.4,2.6e6,1],[1.2,1.8e6,2],[1,1.2e6,3]];
const FIXED={low:[1,1.2e6,2],mid:[1.5,3.8e6,1],high:[2,9e6,0],max:[3,16e6,0]};
const KEY='dpGfxStep:'+location.pathname;
let mode='auto',step=1,limit=.0195,warm=3,sum=0,count=0,slow=0,good=0,wait=4,before=0,noGain=0,trial=false,apply=null;
try{const v=parseInt(localStorage.getItem(KEY),10);if(v>=0&&v<STEPS.length)step=v;}catch(e){}
const now=()=>mode==='auto'?STEPS[step]:FIXED[mode];
function restart(delay){warm=delay;sum=0;count=0;slow=0;good=0;}
function move(to){
step=to;restart(1);
try{localStorage.setItem(KEY,step);}catch(e){}
if(apply)apply(now()[2]);
}
function judge(avg){
if(before){
noGain=avg>before*.94?noGain+1:0;before=0;
if(noGain>=2){noGain=0;limit=avg*1.2;move(Math.max(0,step-2));return;}
}
if(avg>limit){
good=0;
if(trial){trial=false;wait=Math.min(200,wait*3);move(step+1);return;}
if(++slow>=2&&step<STEPS.length-1){before=avg;move(step+1);}
return;
}
slow=0;trial=false;
if(++good>=wait&&step>0&&!MP.on){
const w=innerWidth,h=innerHeight,r=ratio(w,h);
let to=step-1;while(to>0&&size(STEPS[to],w,h)<=r)to--;
if(size(STEPS[to],w,h)>r||STEPS[to][2]<now()[2]){trial=true;move(step-1);}else good=0;
}
}
const size=(s,w,h)=>Math.max(.6,Math.min(devicePixelRatio||1,s[0],Math.sqrt(s[1]/(w*h))));
function ratio(w,h){
const r=size(now(),w,h);
return(devicePixelRatio||1)<2&&(mode==='low'||mode==='mid')?r*(mode==='low'?.7:.85):r;
}
return{
ratio,
get level(){return now()[2];},
get mode(){return mode;},
get step(){return step;},
bind(f){apply=f;f(now()[2]);},
set(m){mode=FIXED[m]?m:'auto';before=noGain=0;trial=false;limit=.0195;restart(1);if(apply)apply(now()[2]);},
tick(raw){
if(mode!=='auto'||document.hidden||raw>.2||raw<=0)return;
if(warm>0){warm-=raw;return;}
sum+=raw;count++;
if(sum>=1.5){const avg=sum/count;sum=0;count=0;judge(avg);}
}
};
})();
const syncMatrices=THREE.Object3D.prototype.updateMatrixWorld;
THREE.Object3D.prototype.updateMatrixWorld=function(force){if(this.visible||!this.parent)syncMatrices.call(this,force);};
