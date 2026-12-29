'use strict';
const C={n:0,x:new Float32Array(MAXC),y:new Float32Array(MAXC),z:new Float32Array(MAXC),sy:new Float32Array(MAXC),b:new Uint8Array(MAXC),painted:new Uint8Array(MAXC),ci:new Uint8Array(MAXC),due:new Float32Array(MAXC),next:new Int8Array(MAXC),glow:new Float32Array(MAXC),pop:new Float32Array(MAXC),vel:new Float32Array(MAXC),shade:new Float32Array(MAXC),shield:new Uint8Array(MAXC),pierce:new Uint8Array(MAXC)};
let paintedCount=0,pending=0;

const m4=new THREE.Matrix4(),q0=new THREE.Quaternion(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),v4=new THREE.Vector3(),sc=new THREE.Vector3(),col=new THREE.Color(),UP=new THREE.Vector3(0,1,0),FWD=new THREE.Vector3(0,0,1),ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(UP,-.2);

let seed=1;
const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};

function addCell(x,y,z,sy,b,tint){
const i=C.n++;
C.x[i]=x;C.y[i]=y;C.z[i]=z;C.sy[i]=sy;C.b[i]=b;C.painted[i]=0;C.due[i]=-1;C.glow[i]=0;C.pop[i]=0;C.vel[i]=0;C.shade[i]=b?.86+rnd()*.06:.62+rnd()*.05;
C.shield[i]=0;C.pierce[i]=0;
aInfo.array[i*2]=0;aInfo.array[i*2+1]=b;
setColor(i,C.shade[i]*tint[0],C.shade[i]*tint[1],C.shade[i]*tint[2]);
setMatrix(i);
}
function setColor(i,r,g,b){const a=aColor.array;a[i*3]=r;a[i*3+1]=g;a[i*3+2]=b;aColor.needsUpdate=true}
function setMatrix(i){
const p=C.pop[i],b=C.b[i],w=b?.94:.95;
sc.set(w*(1-p*.25),C.sy[i]*(1+p*(b?.45:1.6)),w*(1-p*.25));
v1.set(C.x[i],C.y[i]+Math.max(0,p)*(b?.18:.22),C.z[i]);
m4.compose(v1,q0,sc);
cityMesh.setMatrixAt(i,m4);
cityMesh.instanceMatrix.needsUpdate=true;
}

const WORLDS=[
{n:'생두부 시내',i:'🧈',top:[.75,.2,.14],bot:[.93,.84,.7],base:0x2a2458,rim:[.55,.35,1.5],tint:[1.34,1.23,0.92],pal:[0xd8241a,0xf06a1c,0xffc21c,0x5aa42c,0x7a3a18,0xe8452a],mon:'castle',mn:'두부 성',mi:'🏰'},
{n:'순두부 해변',i:'🏖️',top:[.12,.48,.56],bot:[.86,.92,.86],base:0x10506a,rim:[.2,1.2,1.4],tint:[1.30,1.25,0.97],pal:[0xd8241a,0xff7a1c,0x2a9a6a,0xffc81e,0x8a3c18,0xf04a5a],mon:'lighthouse',mn:'어묵꼬치 등대',mi:'🍢'},
{n:'인절미 사막',i:'🏜️',top:[.76,.5,.2],bot:[.96,.86,.62],base:0x6a3f22,rim:[1.5,.9,.25],tint:[1.36,1.15,0.72],pal:[0x8a4a18,0xd8241a,0x4a8a30,0xf08a1c,0x3c2418,0xe8b81c],mon:'pyramid',mn:'인절미 피라미드',mi:'🔺'},
{n:'팥빙수 마을',i:'🍧',top:[.35,.62,.78],bot:[.9,.96,.98],base:0x3c4f7c,rim:[.8,1.1,1.5],tint:[1.26,1.27,1.11],pal:[0x7a2a2a,0xe8304a,0x58b048,0xffc21c,0x9a4aa0,0x4a2418],mon:'crown',mn:'빙수 왕관',mi:'👑'},
{n:'심야 포장마차',i:'🏮',top:[.4,.08,.08],bot:[.62,.22,.12],base:0x14102c,rim:[1.6,.2,1.2],tint:[1.28,1.17,0.87],pal:[0xff3018,0xffa01c,0xffd83a,0x4ab03a,0xff5a3a,0x8a3a18],mon:'robot',mn:'밥솥 로봇',mi:'🤖'},
{n:'연두부 뷔페',i:'🍮',top:[.86,.44,.5],bot:[.98,.88,.84],base:0x6a2a62,rim:[1.5,.5,1],tint:[1.36,1.21,0.97],pal:[0xe83a5a,0xffa82a,0xffd84a,0x6ab84a,0xa85a2a,0xd8241a],mon:'cake',mn:'삼단 두부 케이크',mi:'🎂'},
{n:'쌈채소 숲',i:'🥬',top:[.3,.52,.2],bot:[.86,.92,.7],base:0x1f4a32,rim:[.5,1.5,.4],tint:[1.28,1.25,0.91],pal:[0xb8501c,0xd8241a,0x3a9a34,0x8ac83a,0xffc21c,0x6a3418],mon:'tree',mn:'브로콜리 나무',mi:'🥦'},
{n:'동결건조 기지',i:'🚀',top:[.2,.24,.4],bot:[.62,.68,.8],base:0x23283f,rim:[.3,.6,1.8],tint:[1.24,1.21,1.04],pal:[0xf0381c,0xffa01c,0x58c04a,0xffd83a,0xb8481c,0xe83a7a],mon:'rocket',mn:'케첩 로켓',mi:'🚀'},
{n:'마라탕 화산',i:'🌋',top:[.5,.06,.04],bot:[.9,.4,.16],base:0x3a130d,rim:[1.8,.45,.08],tint:[1.34,1.17,0.84],pal:[0xff2410,0xc81a10,0xff8a1c,0xffc81c,0x8a1a10,0x4aa03a],mon:'heart',mn:'매운맛 심장',mi:'❤️'},
{n:'구름두부 정원',i:'☁️',top:[.42,.66,.88],bot:[.97,.95,.9],base:0x7d6bb0,rim:[1.3,1.2,1.6],tint:[1.36,1.27,1.02],pal:[0xe8302a,0xff9a2a,0xffd83a,0x5ab84a,0x8a4a20,0xe85a8a],mon:'gate',mn:'무지개떡 문',mi:'🌈'}];
const BOMB=[
{i:'🌶️',n:'기본'},{i:'🎆',n:'고춧가루'},{i:'🫙',n:'장독대'},{i:'🛞',n:'롤러'},{i:'🍩',n:'도넛'},{i:'✚',n:'십자'},{i:'🌧️',n:'소나기'},{i:'🏀',n:'통통'},{i:'🌀',n:'회오리'},{i:'🎯',n:'관통'},{i:'👯',n:'쌍둥이'},{i:'🌈',n:'무지개'}];
const PROPI={balloon:'🎈',barrel:'🫙',gift:'🎁',prism:'💎',ufo:'🪰',sponge:'🧽',portal:'🍩',shield:'🧀',wind:'💨'};
const WGIM=[null,'barrel','gift','shield','prism','ufo','sponge','portal','wind','all'];
function stageDef(n){
const w=Math.floor((n-1)/10)%10,k=(n-1)%10,boss=k===9;
seed=(n*7919+101)%2147483646+1;
for(let i=0;i<6;i++)rnd();
const props=['balloon','balloon'];
let shield=false,wind=0;
const give=g=>{if(!g)return;if(g==='shield')shield=true;else if(g==='wind')wind=1.6;else{props.push(g);if(g==='portal')props.push(g)}};
if(w===9){const all=['barrel','gift','shield','prism','ufo','sponge','portal','wind'];give(all[k%8]);give(all[(k+3)%8]);give(all[(k+5)%8])}
else{give(WGIM[w]);if(w>1&&k%3===2)give(WGIM[1+Math.floor(rnd()*(w-1))]);if(w===1&&k>4)props.push('barrel')}
if(k<3||rnd()<.5)props.push('balloon');
const tray=[];
if(n>=4){
const newest=Math.min(10,w+1);
tray.push({t:newest,n:2});
while(tray.length<Math.min(3,w+1)){const t=1+Math.floor(rnd()*newest);if(!tray.some(o=>o.t===t))tray.push({t,n:1})}
if(boss&&w>=2)tray.push({t:11,n:1});
}
return{n,w,k,boss,layout:boss?WORLDS[w].mon:(k+w*3)%10,props,shield,wind,tray,bombs:(w<2?6:w<5?5:4)+(boss?1:0),goal:.72+w*.012,r:3.4-w*.06};
}

const VH=9,vox=new Uint8Array(16*VH*16),land=new Uint8Array(256),hmap=new Float32Array(256);
function vset(x,y,z){x=Math.floor(x);z=Math.floor(z);if(x>=0&&x<16&&z>=0&&z<16&&y>=0&&y<VH)vox[x+z*16+y*256]=1}
function column(x,z,h){for(let y=0;y<h;y++)vset(x,y,z)}
function slab(x,z,w,d,h){for(let a=x;a<x+w;a++)for(let b=z;b<z+d;b++)column(a,b,h)}
const occupied=(x,z)=>x>=0&&z>=0&&x<16&&z<16&&vox[x+z*16]===1;
function scatter(want,wMin,wVar,hMin,hVar){
let made=0;
for(let t=0;t<300&&made<want;t++){
const w=wMin+Math.floor(rnd()*wVar),d=wMin+Math.floor(rnd()*wVar),gx=1+Math.floor(rnd()*(15-w)),gz=1+Math.floor(rnd()*(15-d));
let free=true;
for(let x=gx-1;x<=gx+w;x++)for(let z=gz-1;z<=gz+d;z++)if((x>=gx&&x<gx+w||z>=gz&&z<gz+d)&&occupied(x,z))free=false;
if(!free)continue;
let h=hMin+Math.floor(rnd()*hVar);
if(gz+d>10)h=Math.min(h,2);
slab(gx,gz,w,d,h);made++;
}
}
const LAYOUTS=[
()=>scatter(11,2,2,2,3),
()=>scatter(16,1,2,3,4),
()=>{for(let x=0;x<16;x++)for(let z=0;z<16;z++){const r=Math.hypot(x-7.5,z-7.5);if(r>4.6&&r<6.3&&Math.abs(x-7.5)>1&&Math.abs(z-7.5)>1)column(x,z,1+((x+z)>>1)%3+(z<8?1:0))}slab(7,7,2,2,4)},
()=>{for(const ox of[1,10])for(const oz of[1,10])for(let i=0;i<4;i++){const x=ox+(i%2)*3,z=oz+(i>>1)*3;slab(x,z,2,2,1+Math.floor(rnd()*(oz>8?2:4)))}},
()=>{for(let x=0;x<16;x++){const c=Math.round(8+Math.sin(x*.5+rnd())*2.4);land[x+c*16]=0;land[x+(c-1)*16]=0}for(let t=0;t<14;t++){const x=1+Math.floor(rnd()*13),z=1+Math.floor(rnd()*13);if(land[x+z*16]&&land[x+1+(z+1)*16]&&land[x+(z+1)*16])slab(x,z,2,2,1+Math.floor(rnd()*(z>9?2:3)))}},
()=>{for(let y=0;y<4;y++)slab(4+y,3+y,8-y*2,8-y*2,y+1);for(const x of[1,13])for(const z of[1,13])slab(x,z,2,2,z>8?2:3)},
()=>{for(let z=2;z<15;z+=4){const gap=2+Math.floor(rnd()*11);for(let x=1;x<15;x++)if(Math.abs(x-gap)>1)column(x,z,z>10?1:2)}for(let z=4;z<12;z+=4)column(1+Math.floor(rnd()*14),z,4)},
()=>{land.fill(0);const cs=[[4,4],[11,4],[4,11],[11,11],[7.5,7.5]];for(let x=0;x<16;x++)for(let z=0;z<16;z++)for(let i=0;i<cs.length;i++)if(Math.hypot(x-cs[i][0],z-cs[i][1])<3.4)land[x+z*16]=1;for(let i=0;i<4;i++)slab(cs[i][0]-1,cs[i][1]-1,2,2,i<2?4:2);column(7,7,3);column(8,8,3)},
()=>{for(let x=1;x<15;x++)for(let z=1;z<15;z++)if(rnd()<.55&&x%5!==0)column(x,z,Math.max(1,Math.floor((15-z)/3.2)))},
()=>{for(let x=0;x<5;x++)for(let z=0;z<5;z++)if((x+z)%2===0)slab(1+x*3,1+z*3,2,2,1+Math.floor(rnd()*(z>2?2:4)))}
];
const sq=(x,z,r)=>Math.max(Math.abs(x),Math.abs(z))<=r;
const MONUMENTS={
castle:(x,y,z)=>(Math.abs(Math.abs(x)-4.5)<=1&&Math.abs(Math.abs(z)-4.5)<=1&&(y<6||y===6&&Math.abs(x)>5))||(sq(x,z,4.5)&&!sq(x,z,3.5)&&y<3)||(sq(x,z,1.5)&&y<5),
lighthouse:(x,y,z)=>{const r=Math.hypot(x,z);return(r<2.3&&y<7)||(r<3.3&&y===5)||(r<1.4&&y<9)||(r<5.5&&r>3.6&&y<1+((x*3+z*5)&1))},
pyramid:(x,y,z)=>sq(x,z,6.5-y),
crown:(x,y,z)=>{const r=Math.hypot(x,z),a=Math.atan2(z,x);return(r<5.8&&r>3.9&&y<3+Math.max(0,Math.cos(a*6))*3.5)||(r<1.6&&y<3)},
robot:(x,y,z)=>(Math.abs(Math.abs(x)-1.5)<=.5&&Math.abs(z)<=1&&y<2)||(sq(x,z*1.8,2.5)&&y>=2&&y<5)||(Math.abs(x)<=1.5&&Math.abs(z)<=1.5&&y>=5&&y<7)||(Math.abs(Math.abs(x)-3.5)<=.5&&Math.abs(z)<=.5&&y>=2&&y<5)||(Math.abs(x)<=.5&&Math.abs(z)<=.5&&y===7)||(Math.abs(Math.abs(x)-5.5)<=1&&Math.abs(z-3)<=1&&y<2),
cake:(x,y,z)=>{const r=Math.hypot(x,z);return(r<6.2&&y<2)||(r<4.4&&y<4)||(r<2.4&&y<6)||(r<.8&&y<8)},
tree:(x,y,z)=>(Math.abs(x)<=.5&&Math.abs(z)<=.5&&y<5)||Math.hypot(x,(y-5.5)*1.15,z)<4||(Math.hypot(Math.abs(x)-5.5,z-3)<1.6&&y<2),
rocket:(x,y,z)=>{const r=Math.hypot(x,z);return(r<2.2&&y<6)||(r<2.2-(y-5)*.6&&y>=6)||(Math.min(Math.abs(x),Math.abs(z))<1&&r<4.6-y&&y<4)||(r>4.5&&r<6&&y<1)},
heart:(x,y,z)=>{const X=x/4.6,Y=(y-4.6)/3.8,a=X*X+Y*Y-1;return Math.abs(z)<=1.5&&a*a*a-X*X*Y*Y*Y<=0||(sq(x,z,6)&&!sq(x,z,4.5)&&y<1)},
gate:(x,y,z)=>{const r=Math.hypot(x,y-3);return Math.abs(z)<=1&&((y>=3&&r<6&&r>3.6)||(y<3&&Math.abs(x)>3.6&&Math.abs(x)<6))||(Math.abs(x)<=1.5&&z>2.5&&z<5.5&&y<1)}
};

const cols=[];
for(let i=0;i<256;i++)cols.push(new THREE.Box3());
let def=null;
function buildCity(d){
def=d;
const wd=WORLDS[d.w];
applyWorld(wd);
seed=(d.n*6151+77)%2147483646+1;
for(let i=0;i<6;i++)rnd();
C.n=0;paintedCount=0;pending=0;vox.fill(0);land.fill(1);hmap.fill(0);
if(d.boss||typeof d.layout==='string'){
const f=MONUMENTS[d.layout];
for(let x=0;x<16;x++)for(let z=0;z<16;z++)for(let y=0;y<VH;y++)if(f(x-7.5,y,z-7.5))vset(x,y,z);
}else LAYOUTS[d.layout]();
const open=(x,y,z)=>x<0||z<0||x>15||z>15||y>=VH||(y>=0&&!vox[x+z*16+y*256]);
for(let y=0;y<VH;y++)for(let x=0;x<16;x++)for(let z=0;z<16;z++){
if(!vox[x+z*16+y*256])continue;
hmap[x+z*16]=y+1;
if((open(x+1,y,z)||open(x-1,y,z)||open(x,y,z+1)||open(x,y,z-1)||open(x,y+1,z))&&C.n<MAXC-256)addCell(x-7.5,y+.3,z-7.5,.96,1,wd.tint);
}
for(let x=0;x<16;x++)for(let z=0;z<16;z++){
if(land[x+z*16]&&!vox[x+z*16])addCell(x-7.5,-.1,z-7.5,.24,0,wd.tint);
const h=hmap[x+z*16],b=cols[x+z*16];
if(h){b.min.set(x-8,-.2,z-8);b.max.set(x-7,h-.2,z-7)}
}
if(d.shield){
for(let s=0;s<2;s++){
const cx=(rnd()-.5)*10,cz=(rnd()-.5)*10;
for(let i=0;i<C.n;i++)if(Math.hypot(C.x[i]-cx,C.z[i]-cz)<2.4){C.shield[i]=1;setColor(i,C.shade[i]*1.15,C.shade[i]*.86,C.shade[i]*.25)}
}
}
cityMesh.count=C.n;
aInfo.needsUpdate=true;
placeProps(d.props);
}
function heightAt(x,z){const ix=Math.floor(x+8),iz=Math.floor(z+8);return ix>=0&&iz>=0&&ix<16&&iz<16?hmap[ix+iz*16]:0}
function applyWorld(w){
skyMat.uniforms.uTop.value.setRGB(w.top[0],w.top[1],w.top[2]);
skyMat.uniforms.uBot.value.setRGB(w.bot[0],w.bot[1],w.bot[2]);
const bt=base.material.uniforms.uTint.value.setHex(w.base).multiplyScalar(1.9),bm=Math.max(bt.r,bt.g,bt.b);if(bm>.46)bt.multiplyScalar(.46/bm);
cloudMat.uniforms.uTint.value.setRGB(.28+w.bot[0]*2,.28+w.bot[1]*2,.36+w.bot[2]*2);
rim.material.color.setRGB(w.rim[0],w.rim[1],w.rim[2]);
for(let i=0;i<6;i++)PALETTE[i].setHex(w.pal[i]);
}
