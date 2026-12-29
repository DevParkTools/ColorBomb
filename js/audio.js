'use strict';
let AC=null,master=null,noiseBuf=null,bgmNext=0,beat=0,lastNote=0;
function audioInit(){
if(AC){if(AC.state==='suspended')AC.resume();return}
const A=window.AudioContext||window.webkitAudioContext;
if(!A)return;
AC=new A();
const comp=AC.createDynamicsCompressor();
master=AC.createGain();master.gain.value=opt.sound?.8:0;
master.connect(comp);comp.connect(AC.destination);
noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);
const d=noiseBuf.getChannelData(0);
for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
bgmNext=AC.currentTime+.1;
setInterval(bgm,80);
}
function tone(f,dur,type,vol,when,slide){
if(!AC||!opt.sound)return;
const t=when||AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
o.type=type;o.frequency.setValueAtTime(f,t);
if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);
}
function noise(dur,f0,f1,vol,when){
if(!AC||!opt.sound)return;
const t=when||AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
s.buffer=noiseBuf;f.type='lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
s.connect(f);f.connect(g);g.connect(master);s.start(t,0,dur);
}
const CHORDS=[[130.8,329.6,392,523.3],[110,329.6,440,523.3],[87.3,349.2,440,523.3],[98,293.7,392,493.9]];
function bgm(){
if(!AC||AC.state!=='running')return;
const step=G.fever>0?.15:.22;
if(bgmNext<AC.currentTime)bgmNext=AC.currentTime+.05;
while(bgmNext<AC.currentTime+.25){
if(opt.sound&&opt.music){
const ch=CHORDS[(beat>>3)%4],s=beat%8;
if(s===0||s===3||s===6)tone(ch[0],.32,'triangle',.16,bgmNext);
tone(ch[1+[0,1,2,1,0,2,1,2][s]]*(G.fever>0?2:1),.18,'sine',.055,bgmNext);
if(s%4===0)tone(120,.16,'sine',.2,bgmNext,45);
if(s%2===1)noise(.05,9000,5000,.05,bgmNext);
}
bgmNext+=step;beat++;
}
}
const sndThrow=()=>{noise(.28,400,3200,.22);tone(260,.25,'sine',.12,0,620)};
const sndSplat=(big)=>{noise(big?.6:.35,big?3500:2400,140,big?.55:.4);tone(big?150:190,big?.5:.28,'sine',.45,0,38)};
const sndArp=(n,base)=>{if(!AC)return;const s=[0,4,7,12,16,19,24,28,31,36];for(let i=0;i<n;i++)tone(base*Math.pow(2,s[i%s.length]/12),.35,'triangle',.14,AC.currentTime+i*.065)};
