/* Sonido, música generativa y partículas. */
import {S} from './state.js';
let AC,mus,sfxBus,musBus;
function ac(){
 if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();sfxBus=AC.createGain();musBus=AC.createGain();sfxBus.gain.value=.9;musBus.gain.value=.5;sfxBus.connect(AC.destination);
  const d=AC.createDelay(1),f=AC.createGain();d.delayTime.value=.38;f.gain.value=.34;musBus.connect(AC.destination);musBus.connect(d);d.connect(f);f.connect(d);f.connect(AC.destination);}
 if(AC.state==='suspended')AC.resume();return AC;
}
function note(f,t,d,type,v,bus,f2){
 const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.02,d/4));g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.03);
}
let nb;function noise(t,d,v,fr,type='lowpass',bus=sfxBus){
 if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;}
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;s.loop=true;f.type=type;f.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(bus);s.start(t);s.stop(t+d);
}
const EL={Fuego:t=>{noise(t,.45,.3,900);note(140,t,.35,'sawtooth',.08,sfxBus,50);},Agua:t=>{noise(t,.4,.16,1800,'bandpass');note(700,t,.3,'sine',.1,sfxBus,240);},Naturaleza:t=>{noise(t,.25,.12,3200,'bandpass');note(330,t,.25,'triangle',.12,sfxBus,220);},Arcano:t=>[880,1174,1568].forEach((f,i)=>note(f,t+i*.05,.3,'sine',.08,sfxBus)),Luz:t=>[784,1046,1318].forEach(f=>note(f,t,.5,'sine',.06,sfxBus)),Oscuridad:t=>{note(110,t,.5,'sawtooth',.1,sfxBus,48);noise(t,.4,.1,400);},Tierra:t=>{noise(t,.4,.45,220);note(80,t,.3,'square',.09,sfxBus,38);},Electro:t=>{noise(t,.2,.25,5000,'highpass');note(1900,t,.16,'sawtooth',.06,sfxBus,120);}};
export function sfx(k,x){
 if(!S.sound)return;
 try{ac();const t=AC.currentTime,n=(f,d,ty,v,w=0,f2)=>note(f,t+w,d,ty,v,sfxBus,f2);
 ({tap(){n(520,.07,'triangle',.07);},play(){n(440,.12,'triangle',.12);n(587,.14,'triangle',.1,.07);},summon(){n(196,.3,'sawtooth',.06);n(392,.3,'triangle',.12,.05);noise(t,.2,.12,600);},
  hit(){(EL[x]||EL.Tierra)(t);},shield(){n(1500,.3,'triangle',.12);n(2100,.25,'sine',.07,.03);},die(){n(220,.5,'sawtooth',.08,0,45);noise(t,.4,.12,500);},heal(){[523,659,880].forEach((f,i)=>n(f,.25,'sine',.09,i*.07));},
  trap(){n(300,.08,'square',.08);n(1200,.2,'sawtooth',.07,.08,200);},coin(){n(988,.1,'square',.05);n(1318,.18,'square',.05,.08);},tear(){noise(t,.5,.35,3500,'highpass');n(300,.6,'sawtooth',.05,0,1400);},
  rise(){n(110,1.5,'sawtooth',.07,0,880);n(220,1.5,'triangle',.08,0,1760);noise(t,1.4,.05,2400,'bandpass');},
  flip(){const r=x||0;[[520],[660,880],[660,880,1318],[523,659,784,1046,1568]][r].forEach((f,i)=>n(f,.35,'triangle',.12,i*.08));},
  win(){[523,659,784,1046,1318].forEach((f,i)=>n(f,.4,'triangle',.13,i*.13));},lose(){[392,329,261,196].forEach((f,i)=>n(f,.4,'triangle',.11,i*.17));},no(){n(200,.14,'sawtooth',.07);},turn(){n(392,.2,'triangle',.1);n(784,.35,'triangle',.1,.1);}})[k]?.();}catch{}
}
/* Música: acordes lentos + arpa aleatoria sobre la escala; en combate se añade percusión. */
const TH={city:{ch:[[0,3,7,10],[8,12,15,19],[5,8,12,15],[7,10,14,17]],bar:4.8,root:146.8},battle:{ch:[[0,7,12,15],[-2,5,10,14],[-4,3,8,12],[-5,2,7,11]],bar:2.6,root:130.8,drum:1}};
let theme='city',bar=0,nextT=0;
export function music(k){if(k)theme=k;}
export function startMusic(){
 if(mus)return;
 mus=setInterval(()=>{
  if(!S.music||document.hidden||!AC||AC.state!=='running'){nextT=0;return;}
  const T=TH[theme],now=AC.currentTime;if(!nextT)nextT=now+.1;
  while(nextT<now+.6){
   const c=T.ch[bar++%4],hz=n=>T.root*2**(n/12);
   c.slice(0,3).forEach(n=>{const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();o.type='sawtooth';o.frequency.value=hz(n);o.detune.value=Math.random()*10-5;f.type='lowpass';f.frequency.value=520;g.gain.setValueAtTime(0,nextT);g.gain.linearRampToValueAtTime(.05,nextT+T.bar*.35);g.gain.linearRampToValueAtTime(0,nextT+T.bar*1.1);o.connect(f).connect(g).connect(musBus);o.start(nextT);o.stop(nextT+T.bar*1.15);});
   note(hz(c[0]-12),nextT,T.bar*.9,'sine',.12,musBus);
   for(let i=0;i<8;i++)if(Math.random()<.6)note(hz(c[Math.floor(Math.random()*4)]+12),nextT+i*T.bar/8,.9,'triangle',.05,musBus);
   if(T.drum)[0,3,4,6].forEach(i=>{note(95,nextT+i*T.bar/8,.22,'sine',i%4?.12:.22,musBus,42);});
   nextT+=T.bar;
  }
 },250);
}
export const unlock=()=>{try{ac();}catch{}startMusic();};

/* ---------- partículas ---------- */
const COL={Fuego:['#ffd27a','#ff7a2b','#e23b12'],Agua:['#d6f6ff','#58c6ff','#1f7fd6'],Naturaleza:['#d9ff9a','#6fd65a','#2f8f3a'],Arcano:['#f0d8ff','#b57bff','#6a4bff'],Luz:['#fffbe0','#ffe07a','#ffc13a'],Oscuridad:['#d39bff','#7a2fa8','#2a0d3d'],Tierra:['#e8c89a','#a5743c','#5f4426'],Electro:['#ffffff','#8ff3ff','#ffe95e']};
export const color=el=>COL[el][1];
let cv,cx,P=[],raf=0,amb=null,last=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){const r=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*r;cv.height=innerHeight*r;cx.setTransform(r,0,0,r,0,0);}
export function initFx(){cv=document.getElementById('fx');cx=cv.getContext('2d');size();addEventListener('resize',size);}
const go=()=>{if(!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick);}};
const R=(a,b)=>a+Math.random()*(b-a);
export function burst(el,x,y,n=22,pow=1){
 if(calm)n=4;const C=COL[el]||COL.Luz,shape={Fuego:'glow',Agua:'glow',Naturaleza:'leaf',Arcano:'star',Luz:'star',Oscuridad:'smoke',Tierra:'rock',Electro:'spark'}[el]||'glow';
 for(let i=0;i<n;i++){const a=R(0,6.28),v=R(40,230)*pow;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(el==='Fuego'?60:0),g:{Tierra:600,Agua:420,Fuego:-140,Naturaleza:90}[el]||0,l:0,m:R(.35,.9),r:R(2,6)*(shape==='smoke'?3.5:1),c:C[i%3],s:shape,a:R(0,6)});}
 if(el==='Electro')for(let i=0;i<3;i++)bolt(x+R(-70,70),y-R(90,170),x,y);
 P.push({ring:1,x,y,l:0,m:.4,r:60*pow,c:C[1]});go();
}
export function bolt(x1,y1,x2,y2,c='#aef6ff'){const p=[[x1,y1]];for(let i=1;i<8;i++){const t=i/8;p.push([x1+(x2-x1)*t+R(-16,16),y1+(y2-y1)*t+R(-10,10)]);}p.push([x2,y2]);P.push({bolt:p,l:0,m:.26,c});go();}
export function shoot(el,a,b){ // proyectil elemental de a hasta b
 return new Promise(ok=>{
  if(el==='Electro'){bolt(a.x,a.y,b.x,b.y);bolt(a.x,a.y,b.x,b.y,'#fff6a0');setTimeout(()=>{burst(el,b.x,b.y);ok();},130);return;}
  const n=calm?3:13,C=COL[el];for(let i=0;i<n;i++)P.push({fly:[a,b],l:-i*.016,m:.27,x:a.x,y:a.y,r:9-i*.55,c:C[i%3],s:'glow',a:0,hit:i===0?()=>{burst(el,b.x,b.y);ok();}:null});go();
 });
}
export function text(x,y,t,c='#ff9a8a',big){P.push({t,x,y:Math.max(66,y),vx:0,vy:-46,l:0,m:1,c,r:big?34:25});go();}
export function ambient(k){amb=k;P=P.filter(p=>!p.amb);if(k&&!calm)for(let i=0;i<26;i++)P.push(mote(k,true));go();}
function mote(k,any){const W=innerWidth,H=innerHeight,o={amb:k,x:R(0,W),y:any?R(0,H):0,l:0,m:1e9,a:R(0,6),s:'glow'};
 return Object.assign(o,{0:{vx:0,vy:-6,r:2,c:'#c8ff8a',y:R(0,H)},1:{vx:8,vy:-46,r:2.2,c:'#ff8a3c',y:any?o.y:H+5},2:{vx:-14,vy:42,r:2,c:'#dff6ff'},3:{vx:-70,vy:420,r:1,c:'#9fe8ff',s:'rain'},4:{vx:0,vy:-20,r:2.6,c:'#b07bff',y:any?o.y:H+5},city:{vx:4,vy:-13,r:2.4,c:'#ffcf7a',y:any?o.y:H+5}}[k]);}
function tick(t){
 const dt=Math.min(.05,(t-last)/1000);last=t;raf=0;cx.clearRect(0,0,innerWidth,innerHeight);
 const keep=[];
 for(const p of P){
  p.l+=dt;const q=p.l/p.m;
  if(p.fly){if(q<0){keep.push(p);continue;}if(q>=1){p.hit?.();continue;}const [a,b]=p.fly,e=q*q;p.x=a.x+(b.x-a.x)*e;p.y=a.y+(b.y-a.y)*e-Math.sin(q*3.14)*34;}
  else if(q>=1)continue;
  else if(p.vx!=null){p.vy+=(p.g||0)*dt;p.x+=p.vx*dt+(p.amb!=null&&p.s!=='rain'?Math.sin(t/900+p.a)*.35:0);p.y+=p.vy*dt;}
  if(p.amb!=null&&(p.y<-10||p.y>innerHeight+10||p.x<-10||p.x>innerWidth+10)){keep.push(mote(p.amb,false));continue;}
  keep.push(p);const al=p.amb!=null?.35+.35*Math.sin(t/600+p.a*3):1-Math.max(0,q);
  cx.globalAlpha=Math.max(0,al);cx.globalCompositeOperation=p.s==='smoke'||p.s==='rock'||p.t?'source-over':'lighter';cx.fillStyle=cx.strokeStyle=p.c;
  if(p.t){cx.font=`900 ${p.r}px Cinzel,Georgia,serif`;cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='#0b0710';cx.globalAlpha=Math.min(1,(1-q)*2.5);cx.strokeText(p.t,p.x,p.y);cx.fillText(p.t,p.x,p.y);}
  else if(p.ring){cx.lineWidth=5*(1-q);cx.beginPath();cx.arc(p.x,p.y,p.r*q+4,0,7);cx.stroke();}
  else if(p.bolt){for(const w of [7,2.5]){cx.lineWidth=w;cx.globalAlpha=(1-q)*(w>5?.35:1);cx.beginPath();p.bolt.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));cx.stroke();}}
  else if(p.s==='rain'){cx.lineWidth=1;cx.globalAlpha=.3;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x+3,p.y-16);cx.stroke();}
  else if(p.s==='leaf'||p.s==='rock'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.a+p.l*6);cx.beginPath();p.s==='leaf'?cx.ellipse(0,0,p.r*1.5,p.r*.6,0,0,7):cx.rect(-p.r,-p.r,p.r*2,p.r*1.6);cx.fill();cx.restore();}
  else if(p.s==='star'||p.s==='spark'){const r=p.r*1.5;cx.beginPath();cx.moveTo(p.x,p.y-r);cx.lineTo(p.x+r*.25,p.y);cx.lineTo(p.x,p.y+r);cx.lineTo(p.x-r*.25,p.y);cx.moveTo(p.x-r,p.y);cx.lineTo(p.x,p.y+r*.25);cx.lineTo(p.x+r,p.y);cx.lineTo(p.x,p.y-r*.25);cx.fill();}
  else{const r=Math.max(.5,p.r);cx.beginPath();cx.arc(p.x,p.y,r,0,7);cx.fill();cx.globalAlpha*=.25;cx.beginPath();cx.arc(p.x,p.y,r*2.4,0,7);cx.fill();}
 }
 P=keep;cx.globalAlpha=1;if(P.length)go();else cx.clearRect(0,0,innerWidth,innerHeight);
}
document.addEventListener('visibilitychange',go);
