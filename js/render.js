'use strict';
const quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quadScene=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));
quad.frustumCulled=false;quadScene.add(quad);
const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
const brightMat=sm('uniform sampler2D tS,tP;uniform float uDecay;varying vec2 vU;void main(){vec3 c=texture2D(tS,vU).rgb;float m=max(c.r,max(c.g,c.b));vec3 b=c*smoothstep(1.2,2.,m);gl_FragColor=vec4(clamp(max(b,texture2D(tP,vU).rgb*uDecay-.004),0.,3.),1.);}',{tS:{value:null},tP:{value:null},uDecay:{value:.6}});
const blurMat=sm('uniform sampler2D tS;uniform vec2 uD;varying vec2 vU;void main(){vec3 c=texture2D(tS,vU).rgb*.227;c+=(texture2D(tS,vU+uD*1.385).rgb+texture2D(tS,vU-uD*1.385).rgb)*.316;c+=(texture2D(tS,vU+uD*3.231).rgb+texture2D(tS,vU-uD*3.231).rgb)*.070;gl_FragColor=vec4(c,1.);}',{tS:{value:null},uD:{value:new THREE.Vector2()}});
const compMat=sm('uniform sampler2D tS,tA,tB,tC;uniform float uBloom,uFlash;uniform vec3 uFC;varying vec2 vU;void main(){vec3 c=texture2D(tS,vU).rgb;vec3 b=texture2D(tA,vU).rgb*.45+texture2D(tB,vU).rgb*.45+texture2D(tC,vU).rgb*.35;c+=b*uBloom;vec2 d=vU-.5;c*=1.-dot(d,d)*.42;c=mix(c,uFC,uFlash*.8);c=mix(c,1.-exp(-(c-.8)*2.)*.2,step(vec3(.8),c));gl_FragColor=vec4(c,1.);}',{tS:{value:null},tA:{value:null},tB:{value:null},tC:{value:null},uBloom:{value:1},uFlash:{value:0},uFC:{value:new THREE.Color(1,1,1)}});
const mkRT=(samples)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:samples||0,depthBuffer:!!samples});
let sceneRT=mkRT(4);
const trail=[mkRT(),mkRT()],lv=[mkRT(),mkRT(),mkRT(),mkRT(),mkRT(),mkRT()];
let trailI=0,quality=0;
const gfx=GX.attach({renderer,camera,comp:compMat,src:'tS',uv:'vU',ao:.78,aoRadius:.9,aoFar:90,aoColor:0x40281c});
function pass(mat,target){quad.material=mat;renderer.setRenderTarget(target);renderer.render(quadScene,quadCam)}
