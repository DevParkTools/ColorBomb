'use strict';
const MP={on:false,hold:false,match:null};
THREE.ColorManagement.enabled=false;
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
const GOAL=.7,AUTOFULL=.88,BOMBS=6,RADIUS=3.6,HALF=8;

const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const opt=Object.assign({sound:true,bloom:true,shake:true,flash:true,music:true,vib:true},store.get('cb_opt',{}));
const slots=store.get('cb_slots',[null,null,null]);
let slot=-1;

const canvas=$('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(42,1,.5,260);

const PALETTE=[0xff2e78,0xffa114,0xffe01b,0x2fe07a,0x19c6ff,0x8a5cff].map(h=>new THREE.Color(h));
