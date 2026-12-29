'use strict';
const geoCache={};
function mdl(name){
if(geoCache[name])return geoCache[name];
const raw=atob(MDL[name]),u=new Uint8Array(raw.length);
for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
const dv=new DataView(u.buffer),nv=dv.getUint16(0,true),ni=dv.getUint16(2,true)*3,scale=dv.getFloat32(4,true);
const pos=new Float32Array(nv*3),nrm=new Int8Array(nv*3),cols=new Uint8Array(nv*3),mask=new Uint8Array(nv),part=new Uint8Array(nv),idx=new Uint16Array(ni);
let o=8;
for(let i=0;i<nv*3;i++,o+=2)pos[i]=dv.getInt16(o,true)*scale;
for(let i=0;i<nv*3;i++,o++)nrm[i]=dv.getInt8(o);
for(let i=0;i<nv;i++,o+=5){cols[i*3]=u[o];cols[i*3+1]=u[o+1];cols[i*3+2]=u[o+2];mask[i]=u[o+3];part[i]=u[o+4]}
o+=o&1;
for(let i=0;i<ni;i++,o+=2)idx[i]=dv.getUint16(o,true);
const g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.BufferAttribute(pos,3));
g.setAttribute('normal',new THREE.BufferAttribute(nrm,3,true));
g.setAttribute('aCol',new THREE.BufferAttribute(cols,3,true));
g.setAttribute('aMask',new THREE.BufferAttribute(mask,1,true));
g.setAttribute('aPart',new THREE.BufferAttribute(part,1));
g.setIndex(new THREE.BufferAttribute(idx,1));
geoCache[name]=g;
return g;
}
const toy=()=>new THREE.ShaderMaterial({uniforms:{uTint:{value:new THREE.Color(1,1,1)}},
vertexShader:'attribute vec3 aCol;attribute float aMask;varying vec3 vC;varying vec3 vN;varying vec3 vV;varying float vM;void main(){vC=aCol*2.;vM=aMask;vec4 w=modelMatrix*vec4(position,1.0);vN=mat3(modelMatrix)*normal;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:'uniform vec3 uTint;varying vec3 vC;varying vec3 vN;varying vec3 vV;varying float vM;void main(){vec3 n=normalize(vN),v=normalize(vV),L=normalize(vec3(-.35,.8,.5));vec3 c=vC*mix(vec3(1.),uTint,vM);if(max(vC.r,max(vC.g,vC.b))<1.06){float d=max(dot(n,L),0.);float r=pow(1.-abs(dot(n,v)),3.);c=c*(.56+.46*d+.1*max(n.y,0.))+pow(max(dot(reflect(-L,n),v),0.),24.)*.3+r*vec3(.16,.18,.34);}gl_FragColor=vec4(c,1.);}'});
const ctmp=new THREE.Object3D(),ccol=new THREE.Color();
const clin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
function cook(parts,lit,raw){
 const P=[],N=[],C=[];
 for(const [geo,color,pos,rot,scl] of parts){
  const g=geo.index?geo.toNonIndexed():geo.clone();
  ctmp.position.set(...(pos||[0,0,0]));ctmp.rotation.set(...(rot||[0,0,0]));if(!rot||!rot[3])ctmp.rotation.order='XYZ';
  if(typeof scl==='number')ctmp.scale.setScalar(scl);else ctmp.scale.set(...(scl||[1,1,1]));
  ctmp.updateMatrix();g.applyMatrix4(ctmp.matrix);
  const p=g.attributes.position.array,n=g.attributes.normal.array;ccol.set(color);
  const r=raw?ccol.r:clin(ccol.r),gg=raw?ccol.g:clin(ccol.g),b=raw?ccol.b:clin(ccol.b);
  for(let i=0;i<p.length;i+=3){
   const f=lit?.62+.5*Math.max(0,n[i]*-.4+n[i+1]*.7+n[i+2]*.6):1;
   P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(r*f,gg*f,b*f);
  }
 }
 const o=new THREE.BufferGeometry();
 o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 return o;
}
const cBox=(x,y,z)=>new THREE.BoxGeometry(x,y,z),cBall=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b),cCyl=(a,b,h,n=20,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),cRing=(r,t,n=28,arc=6.2832)=>new THREE.TorusGeometry(r,t,8,n,arc);
const clamped=(w,h,d,q)=>{const g=new THREE.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),k=new THREE.Vector3();for(let i=0;i<p.count;i++){v.set(p.getX(i)*w,p.getY(i)*h,p.getZ(i)*d);k.set(clamp(v.x,-w/2+q,w/2-q),clamp(v.y,-h/2+q,h/2-q),clamp(v.z,-d/2+q,d/2-q));v.sub(k);if(v.length()>1e-5)v.normalize();else v.set(n.getX(i),n.getY(i),n.getZ(i));n.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,k.x+v.x*q,k.y+v.y*q,k.z+v.z*q)}return g};
const tcook=parts=>{const g=cook(parts,0,1),c=g.attributes.color.array,n=c.length/3,a=new Float32Array(c.length);for(let i=0;i<c.length;i++)a[i]=c[i]*.5;g.setAttribute('aCol',new THREE.BufferAttribute(a,3));g.setAttribute('aMask',new THREE.BufferAttribute(new Float32Array(n),1));g.setAttribute('aPart',new THREE.BufferAttribute(new Float32Array(n),1));return g};
const wood=0xc98a4a;
geoCache.island=tcook([[clamped(18.4,1,18.4,.35),wood],...[-3,-1,1,3].map(i=>[cBox(18.45,.7,.05),0xa86c34,[0,0,i*2.3]]),[clamped(5,.9,3,.4),wood,[6,0,-10.4]],[cCyl(.7,.7,1,20),0x7a4a22,[7.2,.02,-10.6]]]);
geoCache.barrel=tcook([[cCyl(.62,.52,1.05,22),0xc81e14],[cCyl(.68,.68,.22,22),0xe8372a,[0,.58,0]],[cBox(.7,.46,.1),0xfff2d8,[0,-.02,.54]],[cBox(.44,.1,.12),0xc81e14,[0,.04,.55]],[cBox(.3,.08,.12),0xc81e14,[0,-.12,.55]]]);
geoCache.ufo=tcook([[cBall(.55,14,10),0x3c4048,[0,0,-.1],[0,0,0],[1,.85,1.3]],[cBall(.4,14,10),0x2c3038,[0,.06,.72]],[cBall(.26,12,10),0xd8281c,[-.26,.16,.88]],[cBall(.26,12,10),0xd8281c,[.26,.16,.88]],[cBall(.5,12,8),0xd8ecf4,[-.75,.42,-.2],[0,.5,.3],[1.3,.1,.6]],[cBall(.5,12,8),0xd8ecf4,[.75,.42,-.2],[0,-.5,-.3],[1.3,.1,.6]],...[-1,1].flatMap(s=>[0,1,2].map(i=>[cBox(.7,.06,.06),0x22252c,[s*.6,-.4,i*.4-.35],[0,0,s*-.7]]))]);
geoCache.portal=tcook([[cRing(.7,.32,30),0xe0a050],[cRing(.7,.3,30),0xff8ab0,[0,0,.1]],...[0,1,2,3,4,5,6,7,8,9].map(i=>[cBox(.16,.05,.05),[0xffffff,0xffe040,0x6ad0f0][i%3],[Math.cos(i*.63)*.7,Math.sin(i*.63)*.7,.4],[0,0,i*2.1]])]);
geoCache.bombcap=tcook([[cCyl(.2,.24,.16,16),0xfff4dc,[0,.62,0]],[new THREE.ConeGeometry(.15,.42,14),0xfff4dc,[0,.88,0]],[cBox(.5,.34,.06),0xfff4dc,[0,-.02,.45]],[cBox(.28,.07,.07),0xc81e14,[0,.03,.46]],[cBox(.18,.06,.07),0xc81e14,[0,-.08,.46]]]);
geoCache.islet0=tcook([[cCyl(2.6,1.6,1.7,30),0x2f62a8,[0,.85,0]],[cCyl(2.45,2.45,.1,30),0xffffff,[0,1.7,0]],[cBall(2.2,20,12),0xfffaf0,[0,1.6,0],[0,0,0],[1,.5,1]],...[...Array(26).keys()].map(i=>[cBall(.2,7,5),i%3?0xffffff:0xf2ead8,[Math.sin(i*2.4)*Math.sqrt(i/26)*2,1.7+Math.sqrt(1-i/30)*1.02,Math.cos(i*2.4)*Math.sqrt(i/26)*2],[i,i,0],[1,.6,.6]])]);
geoCache.islet1=tcook([[cCyl(1.1,1.2,3.4,24),0x3a1a10,[0,1.7,0]],[cCyl(.5,1.1,1,24),0x3a1a10,[0,3.9,0]],[cCyl(.5,.5,.7,18),0xd8281c,[0,4.7,0]],[cCyl(1.14,1.23,1.6,24),0xfff0d0,[0,1.7,0]],[cBox(1.1,.35,.1),0xd8281c,[0,2,1.18]],[cBox(.7,.25,.1),0x3a1a10,[0,1.5,1.2]]]);
geoCache.islet2=tcook([[cCyl(1.9,1.4,.4,28),0xfff6e6,[0,.2,0]],[cCyl(1.6,1.6,.1,28),0xc8261a,[0,.4,0]],...[0,1,2,3,4].map(i=>[cBall(.16,8,6),0x4a9a30,[Math.sin(i*2.1)*.8,.5,Math.cos(i*2.1)*.8]])]);
geoCache.cloud=tcook([[cCyl(.12,.07,13,8),0x8a4a28,[0,.2,-.35],[0,.06,1.5708]],[cCyl(.12,.07,13,8),0x8a4a28,[0,.2,.35],[0,-.04,1.5708]],[cCyl(.13,.13,1.4,8),0xd8281c,[-5.2,.2,-.66],[0,.06,1.5708]],[cCyl(.13,.13,1.4,8),0xd8281c,[-5.2,.2,.56],[0,-.04,1.5708]]]);
const SAUCE=[
cook([[clamped(.8,.95,.62,.28),0xffffff,[0,.05,0]]],0,1),
cook([[cCyl(.42,.46,.8,18),0xffffff,[0,-.05,0]],[cCyl(.2,.42,.3,18),0xffffff,[0,.48,0]]],0,1),
cook([[cCyl(.46,.4,.9,18),0xffffff],[cRing(.44,.05,20),0xffffff,[0,.2,0],[1.5708,0,0]]],0,1),
cook([[cBall(.52,16,12),0xffffff,[0,0,0],[0,0,0],[1,1.05,1]]],0,1),
cook([[cCyl(.48,.48,.82,22),0xffffff],[cRing(.48,.04,22),0xffffff,[0,.38,0],[1.5708,0,0]],[cRing(.48,.04,22),0xffffff,[0,-.38,0],[1.5708,0,0]]],0,1),
cook([[cBall(.58,18,12),0xffffff,[0,0,0],[0,0,0],[1,.85,1]],[cCyl(.4,.44,.3,18),0xffffff,[0,.45,0]]],0,1),
cook([[cCyl(.3,.44,1,12),0xffffff]],0,1),
cook([[cBall(.6,18,14),0xffffff]],0,1)];
