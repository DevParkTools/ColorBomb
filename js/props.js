'use strict';
function part(g,geo,mat){const m=new THREE.Mesh(geo,mat);g.add(m);return m}
const BUILD={
balloon:g=>{
part(g,mdl('balloon'),new THREE.ShaderMaterial({uniforms:{uTime:skyMat.uniforms.uTime,uOff:{value:Math.random()}},
vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
fragmentShader:'uniform float uTime,uOff;varying vec3 vN;void main(){vec3 n=normalize(vN);float h=fract(uTime*.25+uOff+n.x*.35+n.y*.35);vec3 c=clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);float r=pow(clamp(1.-abs(n.z),0.,1.),2.);c=c*.8+r*.45+pow(clamp(dot(n,normalize(vec3(-.4,.6,.7))),0.,1.),30.)*.6;gl_FragColor=vec4(c,1.);}'}));
part(g,mdl('balloonknot'),toyMat);
},
barrel:g=>part(g,mdl('barrel'),toyMat),
gift:g=>part(g,mdl('gift'),toyMat),
prism:g=>part(g,mdl('prism'),toyMat),
ufo:g=>part(g,mdl('ufo'),toyMat),
sponge:g=>part(g,mdl('sponge'),toyMat),
portal:g=>part(g,mdl('portal'),toyMat)
};
const COUNT={balloon:4,barrel:6,gift:3,prism:2,ufo:2,sponge:3,portal:4};
const props=[];
for(const type in COUNT)for(let i=0;i<COUNT[type];i++){
const g=new THREE.Group();BUILD[type](g);g.visible=false;scene.add(g);
props.push({type,g,alive:false,x:0,y:0,z:0,tx:0,tz:0,t:0});
}
function placeProps(list){
for(let i=0;i<props.length;i++){props[i].alive=false;props[i].g.visible=false}
for(let n=0;n<list.length;n++){
const p=props.find(o=>o.type===list[n]&&!o.alive);
if(!p)continue;
for(let t=0;t<40;t++){
p.x=(rnd()-.5)*13;p.z=(rnd()-.5)*13;
if(!props.some(o=>o!==p&&o.alive&&Math.hypot(o.x-p.x,o.z-p.z)<3.4))break;
}
const h=heightAt(p.x,p.z);
p.y=p.type==='balloon'?h+2.2:p.type==='ufo'?Math.max(h+2.5,6):h+.6;
p.tx=p.x;p.tz=p.z;p.t=2+rnd()*2;
p.alive=true;p.g.visible=true;p.g.rotation.set(0,0,0);p.g.scale.set(1,1,1);p.g.position.set(p.x,p.y,p.z);
}
}
function updateProps(dt){
for(let i=0;i<decor.length;i++){const m=decor[i];m.position.y=m.userData.y}
for(let i=0;i<props.length;i++){
const p=props[i];
if(!p.alive)continue;
if(p.type==='ufo'){p.x=Math.sin(G.time*.55+i)*5.5;p.z=Math.cos(G.time*.8+i)*4.5;p.g.rotation.y+=dt*3}
else if(p.type==='sponge'){
const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);
if(d>.2){p.x+=dx/d*dt*1.6;p.z+=dz/d*dt*1.6;p.g.rotation.y=Math.atan2(dx,dz)}
p.y=heightAt(p.x,p.z)+.6;
p.t-=dt;
if(p.t<=0){p.t=4;if(G.screen==='play'&&!G.finished)wash(p.x,p.z,1.7);p.tx=(Math.random()-.5)*12;p.tz=(Math.random()-.5)*12}
}else if(p.type==='portal'||p.type==='prism')p.g.rotation.y+=dt*2;
else if(p.type==='balloon')p.g.rotation.z=Math.sin(G.time*1.4+i)*.12;
const bob=p.type==='sponge'?0:Math.sin(G.time*2+i*2)*.2;
p.g.position.set(p.x,p.y+bob,p.z);
const s=1+Math.sin(G.time*5+i)*.04;
p.g.scale.set(s,2-s,s);
}
}
