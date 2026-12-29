'use strict';
let W=1,H=1,photo=0,touch=matchMedia('(pointer:coarse)').matches;
const view={dist:30,az:0,el:.9,azBase:0,zoom:0,zoomV:0,orbit:0,fx:null};
function resize(){
const iw=innerWidth,ih=innerHeight;
let cw=iw,ch=ih,l=0,t=0,pr=Math.min(devicePixelRatio||1,2)*[1,.8,.62,.5][quality];
if(photo){
const aw=1080,ah=photo===1?1080:1920,k=Math.min(iw/aw,ih/ah);
cw=aw*k;ch=ah*k;l=(iw-cw)/2;t=(ih-ch)/2;W=aw;H=ah;
}else{W=Math.max(2,Math.round(cw*pr));H=Math.max(2,Math.round(ch*pr))}
renderer.setPixelRatio(1);
renderer.setSize(W,H,false);
canvas.style.width=cw+'px';canvas.style.height=ch+'px';canvas.style.left=l+'px';canvas.style.top=t+'px';
sizeTargets();
layout();
}
function sizeTargets(){
const s=quality<2?4:0;
if(sceneRT.samples!==s){sceneRT.dispose();sceneRT=mkRT(s);sceneRT.depthBuffer=true}
sceneRT.setSize(W,H);
const bw=Math.max(2,W>>2),bh=Math.max(2,H>>2);
trail[0].setSize(bw,bh);trail[1].setSize(bw,bh);
for(let i=0;i<3;i++){const w=Math.max(2,bw>>i),h=Math.max(2,bh>>i);lv[i*2].setSize(w,h);lv[i*2+1].setSize(w,h)}
}
const corners=[];
for(let x=-1;x<=1;x+=2)for(let z=-1;z<=1;z+=2){corners.push(new THREE.Vector3(x*(HALF+.4),-1,z*(HALF+.4)),new THREE.Vector3(x*(HALF+.4),.4,z*(HALF+.4)),new THREE.Vector3(x*(HALF-1),3.4,z*(HALF-1)))}
const target=new THREE.Vector3(0,.8,0),camDir=new THREE.Vector3(),camR=new THREE.Vector3(),camU=new THREE.Vector3();
let fitDist=30;
function safe(name){return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name))||0}
const inset={l:0,r:0,t:0,b:0,land:false};
function layout(){
const iw=innerWidth,ih=innerHeight,land=W>H;
let l=0,r=0,t=0,b=0;
if(!photo&&!$('hud').classList.contains('hide')){
const hudH=($('top').offsetHeight+$('barwrap').offsetHeight+$('bombs').offsetHeight+22+safe('--st'))/ih;
if(land){t=Math.min(.2,hudH);b=.02;if(touch){l=r=Math.min(.19,(116+Math.max(safe('--sl'),safe('--sr')))/iw)}}
else{t=Math.min(.24,hudH);const tr=G.tray.length&&!G.auto;b=touch?Math.min(.3,((tr?212:150)+safe('--sb'))/ih):tr?.1:.06}
}else if(photo===2){t=.14;b=.16}
else if(!photo&&!land){t=.04;b=.04}
inset.l=l;inset.r=r;inset.t=t;inset.b=b;inset.land=land;
fit();
}
function fit(){
const{l,r,t,b,land}=inset;
view.azBase=land?.34:0;
view.el=land?.7:(photo?.8:.96);
camera.aspect=W/H;
camera.fov=42;
const tv=Math.tan(camera.fov*Math.PI/360),th=tv*camera.aspect;
const ev=tv*(1-t-b)*(photo?.93:.97),eh=th*(1-l-r)*(photo?.93:.98);
let d=8;
const az=view.azBase+view.orbit;
camDir.set(Math.sin(az)*Math.cos(view.el),Math.sin(view.el),Math.cos(az)*Math.cos(view.el));
camR.crossVectors(UP,camDir).normalize();
camU.crossVectors(camDir,camR);
for(let i=0;i<corners.length;i++){
v4.copy(corners[i]).sub(target);
const x=Math.abs(v4.dot(camR)),y=Math.abs(v4.dot(camU)),z=v4.dot(camDir);
d=Math.max(d,x/eh+z,y/ev+z);
}
fitDist=d;
camera.setViewOffset(W,H,(r-l)*W/2,(b-t)*H/2,W,H);
camera.updateProjectionMatrix();
}
let shake=0,fovPunch=0;
function placeCamera(time){
const az=view.azBase+view.orbit,d=fitDist*(1-view.zoom);
camDir.set(Math.sin(az)*Math.cos(view.el),Math.sin(view.el),Math.cos(az)*Math.cos(view.el));
camera.position.copy(target).addScaledVector(camDir,d);
camera.lookAt(target);
if(shake>0&&opt.shake&&!G.paused){camera.position.x+=Math.sin(time*91)*shake*.14;camera.position.y+=Math.sin(time*113+2)*shake*.14;camera.position.z+=Math.sin(time*77+4)*shake*.09}
camera.updateMatrixWorld();
}
