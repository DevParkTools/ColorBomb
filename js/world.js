'use strict';
const toyMat=toy(),cloudMat=toy();
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uTime:{value:0},uTop:{value:new THREE.Color(.025,.03,.11)},uBot:{value:new THREE.Color(.16,.05,.28)}},
vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
fragmentShader:'uniform float uTime;uniform vec3 uTop,uBot;varying vec3 vP;void main(){float h=vP.y*.5+.5;vec3 c=mix(uBot,uTop,smoothstep(.15,.7,h));c+=uBot*.6*pow(max(0.,1.-abs(vP.y+.35)*2.5),2.);gl_FragColor=vec4(c,1.);}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(150,24,16),skyMat);
scene.add(sky);

const cloth=new THREE.Mesh(new THREE.PlaneGeometry(160,160).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uTop:skyMat.uniforms.uTop,uBot:skyMat.uniforms.uBot},
vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:'uniform vec3 uTop,uBot;varying vec3 vP;void main(){vec2 q=vP.xz/3.4;vec2 s=step(.5,fract(q));vec3 c=mix(uBot,uTop,(s.x+s.y)*.42);vec2 t=fract(vP.xz*2.6);c*=.965+.035*step(.5,fract(t.x+t.y));vec2 d=max(abs(vP.xz-vec2(.7,.9))-9.2,0.);c*=1.-.42*exp(-dot(d,d)*.55);gl_FragColor=vec4(c*.92,1.);}'}));
cloth.position.y=-1.36;scene.add(cloth);
const base=new THREE.Mesh(mdl('island'),toy());base.position.y=-.82;
scene.add(base);
const decor=[];
[['islet0',-8.5,-1.35,-15.5,1.1],['islet1',.5,-1.35,-15,1.05],['islet2',-7.5,-1.35,13.6,1.15],['cloud',4.6,-1.35,12.6,.9],['islet2',15,-1.35,-6,1.1],['islet0',16.5,-1.35,6,1.1],['islet1',-15.5,-1.35,-3,1.1],['islet2',-14.5,-1.35,6,1.3]].forEach(d=>{
const m=new THREE.Mesh(mdl(d[0]),d[0]==='cloud'?cloudMat:toyMat);
m.position.set(d[1],d[2],d[3]);m.scale.setScalar(d[4]);m.userData.y=d[2];if(d[0]==='cloud')m.rotation.y=.12;
scene.add(m);decor.push(m);
});
const rim=new THREE.Mesh(new THREE.BoxGeometry(HALF*2+1.5,.08,HALF*2+1.5),new THREE.MeshBasicMaterial({color:new THREE.Color(.55,.35,1.5)}));
rim.position.y=-.3;rim.visible=false;
scene.add(rim);

const MAXC=1400;
const cellGeo=tcook([[clamped(1,1,1,.13),0xffffff]]);
const aColor=new THREE.InstancedBufferAttribute(new Float32Array(MAXC*3),3);
const aInfo=new THREE.InstancedBufferAttribute(new Float32Array(MAXC*2),2);
aColor.setUsage(THREE.DynamicDrawUsage);
aInfo.setUsage(THREE.DynamicDrawUsage);
cellGeo.setAttribute('aColor',aColor);
cellGeo.setAttribute('aInfo',aInfo);
const curdTex=(()=>{
const N=128,data=new Uint8Array(N*N*4),grid=p=>{const g=new Float32Array(p*p);for(let i=0;i<p*p;i++)g[i]=Math.random();return(x,y)=>{const fx=x*p/N,fy=y*p/N,ix=fx|0,iy=fy|0;let u=fx-ix,w=fy-iy;u=u*u*(3-2*u);w=w*w*(3-2*w);const a=g[iy%p*p+ix%p],b=g[iy%p*p+(ix+1)%p],c=g[(iy+1)%p*p+ix%p],d=g[(iy+1)%p*p+(ix+1)%p];return(a+(b-a)*u)*(1-w)+(c+(d-c)*u)*w}};
const o=[6,14,32,64].map(grid);
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=(y*N+x)*4,a=o[0](x,y),b=o[1](x,y),c=o[2](x,y),d=o[3](x,y);data[q]=(a*.4+b*.3+c*.2+d*.1)*255;data[q+1]=Math.max(0,1-Math.max(0,c*.6+d*.4-.2)*3.2)*255;data[q+2]=(b*.5+a*.5)*255;data[q+3]=255}
const t=new THREE.DataTexture(data,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
})();
const cellMat=new THREE.ShaderMaterial({uniforms:{uCurd:{value:curdTex}},
vertexShader:'attribute vec3 aColor;attribute vec2 aInfo;attribute vec3 aCol;attribute float aMask;attribute float aPart;varying vec3 vC;varying vec3 vN;varying vec3 vP;varying vec2 vI;varying float vY;varying float vB;varying float vG;varying vec3 vW;void main(){vC=aColor;vI=aInfo;vN=normal;vP=position;vB=aCol.r*2.;vG=aMask;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.0);vY=w.y;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:'uniform sampler2D uCurd;varying vec3 vW;varying vec3 vC;varying vec3 vN;varying vec3 vP;varying vec2 vI;varying float vY;varying float vB;varying float vG;float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}void main(){vec3 n=normalize(vN);float l=.7+.36*max(dot(n,normalize(vec3(.25,.85,.45))),0.);float bev=1.-max(abs(n.x),max(abs(n.y),abs(n.z)));float sat=smoothstep(.15,.4,max(vC.r,max(vC.g,vC.b))-min(vC.r,min(vC.g,vC.b)));vec3 c=vC*l*(1.+bev*.5)*(vI.y<.5?1.4:1.);vec3 bw=pow(abs(n),vec3(6.));bw/=bw.x+bw.y+bw.z;vec3 tx=texture2D(uCurd,vW.zy*.23).rgb*bw.x+texture2D(uCurd,vW.xz*.23).rgb*bw.y+texture2D(uCurd,vW.xy*.23).rgb*bw.z;c*=1.+(tx.r-.5)*.13-tx.g*.15*(1.-sat*.8);float run=sat*(1.-bw.y)*smoothstep(.42,.62,tx.b);c*=1.-run*.16;c*=mix(.8,1.,clamp(vY*.3+.45,0.,1.));c+=sat*pow(max(dot(n,normalize(vec3(.1,.8,.6))),0.),26.)*.28;c+=vC*vI.x*.22;gl_FragColor=vec4(c,1.);}'});
const cityMesh=new THREE.InstancedMesh(cellGeo,cellMat,MAXC);
cityMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
cityMesh.frustumCulled=false;
scene.add(cityMesh);
