'use strict';
const GX=(()=>{
const KEY='dpFx:'+location.pathname;
let on=true;
try{on=localStorage.getItem(KEY)!=='0';}catch(e){}
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new THREE.Scene();
const fsGeo=new THREE.BufferGeometry();
fsGeo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
fsGeo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
const fsMesh=new THREE.Mesh(fsGeo);fsMesh.frustumCulled=false;fsScene.add(fsMesh);
const fsMat=(uniforms,fragmentShader)=>new THREE.ShaderMaterial({uniforms,vertexShader:VS,fragmentShader:'precision highp float;varying vec2 v;'+fragmentShader,depthTest:false,depthWrite:false});
function draw(renderer,mat,target){fsMesh.material=mat;renderer.setRenderTarget(target);renderer.render(fsScene,fsCam);}
const heavy=()=>on&&(GFX.mode==='auto'?GFX.step<=1:GFX.mode==='high'||GFX.mode==='max');
const light=()=>on&&GFX.level<3;

const POST=`
uniform sampler2D gxAo;uniform vec2 gxPx,gxC,gxSun;uniform float gxAoK,gxBlur,gxAsp,gxFlare;uniform vec3 gxAoC,gxSunC;
float gxDisc(vec2 p,vec2 c,float r,float s){p-=c;p.x*=gxAsp;return smoothstep(r+s,r-s,length(p));}
void main(){gxBase();vec3 c=gl_FragColor.rgb;
if(gxBlur>.002){vec2 d=(GXV-gxC)*gxBlur;float e=smoothstep(.1,.62,length(d)/gxBlur);vec3 g0=texture2D(GXS,GXV).rgb,gq=vec3(0.);d*=.026;float gj=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<6;i++)gq+=min(texture2D(GXS,GXV-d*(float(i)+gj)).rgb,vec3(1.5));c+=(gq/6.-min(g0,vec3(1.5)))*e;}
if(gxAoK>0.){float a=(texture2D(gxAo,GXV+gxPx).r+texture2D(gxAo,GXV-gxPx).r+texture2D(gxAo,GXV+vec2(gxPx.x,-gxPx.y)).r+texture2D(gxAo,GXV+vec2(-gxPx.x,gxPx.y)).r)*.25;c*=mix(gxAoC,vec3(1.),1.-(1.-a)*gxAoK);}
if(gxFlare>.002){vec2 m=vec2(.5)-gxSun,p=GXV;vec2 q=p-gxSun;q.x*=gxAsp;float r=length(q),an=atan(q.y,q.x);
float g=exp(-r*7.)*.55+exp(-r*2.2)*.12;g+=pow(abs(sin(an*3.+.6)),24.)*exp(-r*4.5)*.3;
g+=exp(-abs(q.y)*90.)*exp(-abs(q.x)*3.)*.35;vec3 f=gxSunC*g;
f+=vec3(1.,.55,.3)*gxDisc(p,gxSun+m*.7,.035,.012)*.11;f+=vec3(.4,.9,.6)*gxDisc(p,gxSun+m*1.25,.06,.02)*.07;
f+=vec3(.45,.6,1.)*gxDisc(p,gxSun+m*1.6,.026,.01)*.13;f+=vec3(1.,.8,.4)*(gxDisc(p,gxSun+m*2.1,.13,.02)-gxDisc(p,gxSun+m*2.1,.115,.02)*.75)*.09;
c+=f*gxFlare*(1.-clamp(c*.45,0.,.75));}
gl_FragColor.rgb=c;}`;
const aoM=fsMat({d:{value:null},px:{value:new THREE.Vector2()},pr:{value:new THREE.Vector4()},nf:{value:new THREE.Vector2()},rad:{value:.6},far:{value:80}},`
uniform sampler2D d;uniform vec2 px,nf;uniform vec4 pr;uniform float rad,far;
float lz(vec2 u){float z=texture2D(d,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
vec3 ps(vec2 u){float z=lz(u);return vec3(((u*2.-1.)+pr.zw)*pr.xy*z,-z);}
void main(){vec3 p=ps(v);float z=-p.z;if(z>far){gl_FragColor=vec4(1.);return;}
vec3 a=ps(v+vec2(px.x,0.))-p,b=p-ps(v-vec2(px.x,0.)),e=ps(v+vec2(0.,px.y))-p,f=p-ps(v-vec2(0.,px.y));
vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(e.z)<abs(f.z)?e:f));
float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;
vec2 k=vec2(rad/z)/pr.xy*.5;float o=0.;
for(int i=0;i<9;i++){float t=(float(i)+.5)/9.;float w=an+float(i)*2.39996;vec3 q=ps(v+vec2(cos(w),sin(w))*k*sqrt(t))-p;float l=dot(q,q);o+=max(0.,dot(n,q)-.02*rad-z*.0012)/(l+.01*rad*rad)*sqrt(l)*max(0.,1.-l/(rad*rad*1.6));}
gl_FragColor=vec4(vec3(mix(clamp(1.-o*.3,0.,1.),1.,smoothstep(far*.6,far,z))),1.);}`);
const aoRT=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
const empty=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);empty.needsUpdate=true;

function attach(o){
const m=o.comp,S=o.src,U=o.uv||'v',u=m.uniforms,sun=new THREE.Vector3();
Object.assign(u,{gxAo:{value:empty},gxPx:{value:new THREE.Vector2()},gxC:{value:new THREE.Vector2(.5,.5)},gxSun:{value:new THREE.Vector2(.5,.5)},gxAoK:{value:0},gxBlur:{value:0},gxAsp:{value:1},gxFlare:{value:0},gxAoC:{value:new THREE.Color(o.aoColor===undefined?0x000000:o.aoColor)},gxSunC:{value:new THREE.Color(1,1,1)}});
m.fragmentShader=m.fragmentShader.replace(/void main\(\)/,'void gxBase()')+POST.replace(/GXV/g,U).replace(/GXS/g,S);
m.needsUpdate=true;
const s={blur:0,flare:0,x:.5,y:.5,sunColor:u.gxSunC.value,aoK:o.ao||0,
before(rt){
const want=!!s.aoK&&heavy();
if(want!==!!rt.depthTexture){rt.dispose();rt.depthTexture=want?new THREE.DepthTexture(rt.width,rt.height):null;}
},
sun(x,y,z,dir){
sun.set(x,y,z);if(dir)sun.multiplyScalar(500).add(o.camera.position);
sun.project(o.camera);u.gxSun.value.set(sun.x*.5+.5,sun.y*.5+.5);
return sun.z<1?Math.max(0,1-Math.max(0,Math.max(Math.abs(sun.x),Math.abs(sun.y))-.85)*3.5):0;
},
after(rt){
const w=rt.width,h=rt.height,ao=!!rt.depthTexture;
u.gxAsp.value=w/h;u.gxBlur.value=light()?s.blur:0;u.gxC.value.set(s.x,s.y);u.gxFlare.value=light()?s.flare:0;
u.gxAoK.value=ao?s.aoK:0;
if(!ao)return;
const k=Math.min(.5,720/Math.max(w,h)),aw=Math.max(2,Math.round(w*k)),ah=Math.max(2,Math.round(h*k));
if(aoRT.width!==aw||aoRT.height!==ah)aoRT.setSize(aw,ah);
const c=o.camera,e=c.projectionMatrix.elements,a=aoM.uniforms;
a.d.value=rt.depthTexture;a.px.value.set(1/aw,1/ah);a.pr.value.set(1/e[0],1/e[5],e[8],e[9]);a.nf.value.set(c.near,c.far);a.rad.value=o.aoRadius||.6;a.far.value=o.aoFar||80;
draw(o.renderer,aoM,aoRT);u.gxAo.value=aoRT.texture;u.gxPx.value.set(1/aw,1/ah);
}};
return s;
}

const SHADOW=`uniform sampler2D gxSm;uniform mat4 gxSa,gxSb;uniform float gxSk;
float gxTap(vec2 u,float z){vec2 t=u*vec2(2048.,1024.)-.5,f=fract(t);t=(floor(t)+.5)/vec2(2048.,1024.);vec2 e=1./vec2(2048.,1024.);
vec4 s=step(vec4(z),vec4(texture2D(gxSm,t).r,texture2D(gxSm,t+vec2(e.x,0.)).r,texture2D(gxSm,t+vec2(0.,e.y)).r,texture2D(gxSm,t+e).r));return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);}
float gxShadow(vec3 w){if(gxSk<=0.)return 1.;vec3 p=(gxSa*vec4(w,1.)).xyz;vec2 b=abs(p.xy-.5);float o=0.,m=max(b.x,b.y),k=1.;
if(m>.485){p=(gxSb*vec4(w,1.)).xyz;b=abs(p.xy-.5);m=max(b.x,b.y);if(m>.485)return 1.;o=.5;k=1.-smoothstep(.4,.485,m);}
if(p.z>1.)return 1.;vec2 u=vec2(p.x*.5+o,p.y);vec2 e=vec2(.7/2048.,.7/1024.);
float s=(gxTap(u+e,p.z)+gxTap(u-e,p.z))*.5;return mix(1.,s,gxSk*k);}`;
function shadows(o){
const rt=new THREE.WebGLRenderTarget(2048,1024,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
rt.depthTexture=new THREE.DepthTexture(2048,1024);rt.scissorTest=true;
const mat=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4});
const uni={gxSm:{value:rt.depthTexture},gxSa:{value:new THREE.Matrix4()},gxSb:{value:new THREE.Matrix4()},gxSk:{value:0}};
const cams=o.sizes.map(r=>{const c=new THREE.OrthographicCamera(-r,r,r,-r,1,o.depth||160);c.layers.set(5);return c;});
const proxies=[];
const bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
const dir=new THREE.Vector3().copy(o.dir).normalize(),p=new THREE.Vector3(),q=new THREE.Quaternion(),qi=new THREE.Quaternion();
{const c=cams[0];c.position.copy(dir);c.lookAt(0,0,0);q.copy(c.quaternion);qi.copy(q).invert();}
return{uniforms:uni,
proxy(m,make){
m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
const g=make==='cone'?new THREE.ConeGeometry(.5,1,7,1,true):new THREE.IcosahedronGeometry(.5,1);
g.scale(sz.x,sz.y,sz.z);g.translate(c.x,c.y,c.z);
const x=new THREE.InstancedMesh(g,mat,m.instanceMatrix.count);x.instanceMatrix=m.instanceMatrix;x.frustumCulled=false;x.layers.set(5);o.scene.add(x);proxies.push([x,m]);
},
cast(...list){for(const m of list)m.traverse(c=>c.layers.enable(5));},
update(x,y,z,x2,y2,z2){
const act=heavy();uni.gxSk.value=act?o.strength:0;
if(!act)return;
for(const q of proxies){q[0].count=q[1].count;q[0].visible=q[1].visible;}
const r=o.renderer,ov=o.scene.overrideMaterial;o.scene.overrideMaterial=mat;
for(let i=0;i<2;i++){
const c=cams[i],t=2*o.sizes[i]/1024;
p.set(i?x2:x,i?y2:y,i?z2:z).applyQuaternion(qi);p.x=Math.round(p.x/t)*t;p.y=Math.round(p.y/t)*t;p.applyQuaternion(q);
c.quaternion.copy(q);c.position.copy(p).addScaledVector(dir,(o.depth||160)*.5);c.updateMatrixWorld();
rt.viewport.set(i*1024,0,1024,1024);rt.scissor.set(i*1024,0,1024,1024);
r.setRenderTarget(rt);r.render(o.scene,c);
(i?uni.gxSb:uni.gxSa).value.multiplyMatrices(bias,c.projectionMatrix).multiply(c.matrixWorldInverse);
}
o.scene.overrideMaterial=ov;
}};
}

const CLOUD=`uniform sampler2D gxCl;vec2 gxCloud(vec3 n){if(n.y<.01)return vec2(0.);vec2 u=vec2(atan(n.x,-n.z)/6.28318+.5,sqrt(clamp(n.y,0.,1.)));return textureLod(gxCl,u,0.).rg;}`;
function clouds(o){
const rt=new THREE.WebGLRenderTarget(o.w||512,o.h||160,{depthBuffer:false,wrapS:THREE.RepeatWrapping,generateMipmaps:false});
const u={t:{value:0},cov:{value:o.cover||.5},sd:{value:new THREE.Vector3().copy(o.sun).normalize()},sc:{value:o.scale||1}};
const m=fsMat(u,`uniform float t,cov,sc;uniform vec3 sd;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float dn(vec3 p){vec3 q=p*sc+vec3(t*.05+40.,30.,t*.02+40.);float a=n(q)*.55+n(q*2.3)*.28+n(q*5.1)*.17;float y=(p.y-1.)/.7;return clamp((a-1.+cov)*4.*smoothstep(0.,.2,y)*smoothstep(1.,.45,y),0.,1.);}
void main(){float a=(v.x-.5)*6.28318,y=v.y*v.y;if(y<.015){gl_FragColor=vec4(0.);return;}float c=sqrt(1.-y*y);vec3 d=vec3(sin(a)*c,y,-cos(a)*c);
float e=y*.85+.2,tr=1.,li=0.,w=.7/e/12.;vec3 r=vec3(d.x,e,d.z);
for(int i=0;i<12;i++){vec3 p=r*(1./e+(float(i)+.5)*w);float s=dn(p);if(s>.01){float l=exp(-(dn(p+sd*.16)+dn(p+sd*.34))*1.5);float b=1.-exp(-s*2.2);li+=tr*b*l;tr*=1.-b;if(tr<.04)break;}}
float al=1.-tr;gl_FragColor=vec4(al>.001?li/al:0.,al*smoothstep(.02,.13,y),0.,1.);}`);
let k=0;
return{uniforms:u,tex:{value:rt.texture},
update(time){if(heavy()?k++%4:k++)return;u.t.value=time;draw(o.renderer,m,rt);}};
}

const SCATTER=`vec3 gxScatter(vec3 c,vec3 n,vec3 sd,vec3 hor,vec3 sc,float k){float mu=dot(n,sd),y=max(n.y,0.),od=1./(y*9.+.55);
float ray=.0597*(1.+mu*mu)*8.,g=.78,mie=(1.-g*g)/pow(max(1.+g*g-2.*g*mu,.001),1.5)*.0597;vec3 ext=exp(-vec3(.16,.3,.62)*od*.55);
vec3 s=(hor*(1.-ext)*ray*1.15+sc*mie*(1.-exp(-od*.5))*.6)*(1.-.45*max(hor.g,hor.b));return mix(c,c*mix(vec3(1.),ext+.25,.35)+s,k);}`;

function ribbons(o){
const N=o.count,L=o.length,V=N*L*2,pos=new Float32Array(V*3),col=new Float32Array(V*4),idx=new Uint16Array(N*(L-1)*6),pts=new Float32Array(N*L*3),len=new Int16Array(N),rgb=new Float32Array(N*3).fill(1),wid=new Float32Array(N).fill(o.width);
let q=0;for(let r=0;r<N;r++)for(let i=0;i<L-1;i++){const a=(r*L+i)*2;idx[q++]=a;idx[q++]=a+1;idx[q++]=a+2;idx[q++]=a+2;idx[q++]=a+1;idx[q++]=a+3;}
const g=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(pos,3),ca=new THREE.BufferAttribute(col,4);
pa.setUsage(THREE.DynamicDrawUsage);ca.setUsage(THREE.DynamicDrawUsage);
g.setAttribute('position',pa);g.setAttribute('color',ca);g.setIndex(new THREE.BufferAttribute(idx,1));
const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,blending:o.additive?THREE.AdditiveBlending:THREE.NormalBlending}));
mesh.frustumCulled=false;if(o.order)mesh.renderOrder=o.order;o.scene.add(mesh);
const alpha=o.alpha===undefined?.7:o.alpha;
return{mesh,
push(r,x,y,z){const b=r*L*3;if(o.step&&len[r]>1&&Math.hypot(x-pts[b+3],y-pts[b+4],z-pts[b+5])<o.step){pts[b]=x;pts[b+1]=y;pts[b+2]=z;return;}if(!len[r]){for(let i=0;i<L;i++){pts[b+i*3]=x;pts[b+i*3+1]=y;pts[b+i*3+2]=z;}}else{pts.copyWithin(b+3,b,b+(L-1)*3);pts[b]=x;pts[b+1]=y;pts[b+2]=z;}if(len[r]<L)len[r]++;},
shift(x,y,z){for(let i=0;i<pts.length;i+=3){pts[i]+=x;pts[i+1]+=y;pts[i+2]+=z;}},
color(r,a,b,c){rgb[r*3]=a;rgb[r*3+1]=b;rgb[r*3+2]=c;},
size(r,w){wid[r]=w;},
fade(r){if(len[r])len[r]--;},
clear(r){if(r===undefined)len.fill(0);else len[r]=0;},
flush(cam){
let any=false;const X=cam.position.x,Y=cam.position.y,Z=cam.position.z,show=light(),ortho=cam.isOrthographicCamera;
for(let r=0;r<N;r++){
const n=show?len[r]:0,b=r*L*3;
if(n<2){for(let i=r*L*2;i<(r+1)*L*2;i++)col[i*4+3]=0;continue;}
any=true;
for(let i=0;i<L;i++){
const j=Math.min(i,n-1),k=b+j*3,e=Math.min(j+1,n-1),f=Math.max(j-1,0),x=pts[k],y=pts[k+1],z=pts[k+2];
const tx=pts[b+f*3]-pts[b+e*3],ty=pts[b+f*3+1]-pts[b+e*3+1],tz=pts[b+f*3+2]-pts[b+e*3+2];
const vx=ortho?0:X-x,vy=ortho?0:Y-y,vz=ortho?1:Z-z;
let cx=ty*vz-tz*vy,cy=tz*vx-tx*vz,cz=tx*vy-ty*vx;const l=Math.sqrt(cx*cx+cy*cy+cz*cz),t=1-i/(n-1),w=l>1e-6?wid[r]*Math.max(0,t)/l:0;
cx*=w;cy*=w;cz*=w;
const p=(r*L+i)*6;pos[p]=x+cx;pos[p+1]=y+cy;pos[p+2]=z+cz;pos[p+3]=x-cx;pos[p+4]=y-cy;pos[p+5]=z-cz;
const a=alpha*Math.max(0,t),c=(r*L+i)*8;
col[c]=col[c+4]=rgb[r*3];col[c+1]=col[c+5]=rgb[r*3+1];col[c+2]=col[c+6]=rgb[r*3+2];col[c+3]=col[c+7]=a;
}
}
mesh.visible=any;if(any){pa.needsUpdate=true;ca.needsUpdate=true;}
}};
}
return{attach,shadows,clouds,ribbons,SHADOW,CLOUD,SCATTER,heavy,light,
get on(){return on;},set on(x){on=x;},
save(){try{localStorage.setItem(KEY,on?'1':'0');}catch(e){}}};
})();
