'use strict';
function wash(x,z,r){
let any=false;
for(let i=0;i<C.n;i++){
if(!C.painted[i]||Math.hypot(C.x[i]-x,C.z[i]-z)>r)continue;
C.painted[i]=0;paintedCount--;any=true;
setColor(i,C.shade[i]*1.32,C.shade[i]*1.21,C.shade[i]*.93);
C.vel[i]=-5;
}
if(any){v4.set(x,heightAt(x,z)+.5,z);ring(v4.x,v4.y,v4.z,r*1.3,WASHC,.5,0);noise(.25,900,200,.2)}
}
const WASHC=new THREE.Color(.7,.75,.9);

function pool(geo,mat,n){
const mesh=new THREE.InstancedMesh(geo,mat,n);
mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
mesh.frustumCulled=false;
for(let i=0;i<n;i++){m4.makeScale(0,0,0);mesh.setMatrixAt(i,m4);mesh.setColorAt(i,col.setRGB(1,1,1))}
mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
scene.add(mesh);
return{mesh,n,head:0,cap:n,live:0,p:new Float32Array(n*3),v:new Float32Array(n*3),life:new Float32Array(n),max:new Float32Array(n),size:new Float32Array(n),g:new Float32Array(n)};
}
const drops=pool(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial(),700);
const sparks=pool(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({blending:THREE.AdditiveBlending,transparent:true,opacity:.5,depthWrite:false}),1400);
let emitN=0;
function emit(P,x,y,z,vx,vy,vz,life,size,g,r,gg,b){
if(++emitN&1)return;
const i=P.head;P.head=(P.head+1)%P.cap;
const k=i*3;
P.p[k]=x;P.p[k+1]=y;P.p[k+2]=z;P.v[k]=vx;P.v[k+1]=vy;P.v[k+2]=vz;
P.life[i]=life;P.max[i]=life;P.size[i]=size;P.g[i]=g;
P.mesh.setColorAt(i,col.setRGB(r,gg,b));
P.mesh.instanceColor.needsUpdate=true;
}
function updatePool(P,dt){
let dirty=false;
for(let i=0;i<P.n;i++){
if(P.life[i]<=0)continue;
dirty=true;
P.life[i]-=dt;
const k=i*3;
if(P.life[i]<=0){m4.makeScale(0,0,0);P.mesh.setMatrixAt(i,m4);continue}
P.v[k+1]-=P.g[i]*dt;
P.p[k]+=P.v[k]*dt;P.p[k+1]+=P.v[k+1]*dt;P.p[k+2]+=P.v[k+2]*dt;
let flat=false;
if(P.g[i]>10&&P.p[k+1]<.12&&Math.abs(P.p[k])<HALF&&Math.abs(P.p[k+2])<HALF){P.p[k+1]=.12;P.v[k]=0;P.v[k+1]=0;P.v[k+2]=0;flat=true}
const s=P.size[i]*Math.min(1,P.life[i]/P.max[i]*2.2);
v1.set(P.p[k],P.p[k+1],P.p[k+2]);
v2.set(P.v[k],P.v[k+1],P.v[k+2]);
const sp=v2.length();
if(flat){sc.set(s*1.9,s*.25,s*1.9);m4.compose(v1,q0,sc)}
else{
const st=1+Math.min(2.5,sp*.09);
if(sp>.01)qa.setFromUnitVectors(UP,v2.multiplyScalar(1/sp));else qa.identity();
sc.set(s/Math.sqrt(st),s*st,s/Math.sqrt(st));
m4.compose(v1,qa,sc);
}
P.mesh.setMatrixAt(i,m4);
}
if(dirty)P.mesh.instanceMatrix.needsUpdate=true;
}
const qa=new THREE.Quaternion();

const ringGeo=new THREE.RingGeometry(.9,1,64);
ringGeo.rotateX(-Math.PI/2);
const rings=[];
for(let i=0;i<20;i++){
const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
m.visible=false;scene.add(m);
rings.push({m,t:0,dur:1,r:1,delay:0});
}
let ringHead=0;
function ring(x,y,z,r,color,dur,delay){
const o=rings[ringHead];ringHead=(ringHead+1)%rings.length;
o.t=0;o.dur=dur;o.r=r;o.delay=delay||0;o.m.position.set(x,y,z);o.m.material.color.copy(color).multiplyScalar(.5);o.m.visible=false;o.live=true;
}

const pillar=new THREE.Mesh(new THREE.CylinderGeometry(1,1,40,40,1,true),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,uniforms:{uTime:skyMat.uniforms.uTime,uA:{value:0}},
vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
fragmentShader:'uniform float uTime,uA;varying vec2 vU;void main(){float h=fract(vU.x*2.+vU.y*3.-uTime*1.4);vec3 c=clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);gl_FragColor=vec4(c*uA*(1.-vU.y)*.28,1.);}'}));
pillar.position.y=19;pillar.visible=false;
scene.add(pillar);

function bombMesh(){
const g=new THREE.Group(),body=new THREE.Mesh(mdl('s_ball'),new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color()}},
vertexShader:'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
fragmentShader:'uniform vec3 uC;varying vec3 vN;varying vec3 vP;void main(){vec3 n=normalize(vN);float d=clamp(dot(n,normalize(vec3(-.3,.6,.7))),0.,1.);vec3 c=uC*(.55+.55*d)+pow(d,24.)*.9+uC*pow(clamp(1.-abs(n.z),0.,1.),2.)*1.4;float e=min(length(vP-vec3(-.17,.08,.46)),length(vP-vec3(.17,.08,.46)));c=mix(vec3(.05,.02,.12),c,smoothstep(.07,.09,e));gl_FragColor=vec4(c,1.);}'})),
cap=new THREE.Mesh(mdl('bombcap'),toyMat),
fuse=new THREE.Mesh(new THREE.OctahedronGeometry(.14),new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,1.8,.6)}));
fuse.visible=false;
g.add(body,cap,fuse);g.visible=false;scene.add(g);
return{g,body,fuse,on:false,kind:0,delay:0,vis:true,main:false,t:0,dur:1,from:new THREE.Vector3(),to:new THREE.Vector3(),ci:0,r:1,arc:1,mega:false};
}
const bombs=[];
for(let i=0;i<48;i++)bombs.push(bombMesh());
const sauce=GX.ribbons({scene,count:48,length:18,width:.34,alpha:.75,step:.12});
const hand=bombMesh();
const reticle=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
const reticle2=reticle.clone();
scene.add(reticle,reticle2);
const dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}),22);
dots.frustumCulled=false;
scene.add(dots);
