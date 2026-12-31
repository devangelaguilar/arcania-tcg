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

/* ---------- efectos visuales ----------
   Las texturas se dibujan una sola vez y luego se estampan: es lo que mantiene fluido un móvil modesto.
   El lienzo solo existe en pantalla mientras hay algo que animar. */
const COL={Fuego:['#fff1c2','#ff8a2a','#d92f0a'],Agua:['#eafbff','#46b8f5','#1561c4'],Naturaleza:['#f2ffc9','#7ddb4e','#23803a'],Arcano:['#fdeaff','#c77dff','#6433e0'],Luz:['#ffffff','#ffd968','#f09a1a'],Oscuridad:['#ffd6e6','#b0306e','#3f0d3a'],Tierra:['#fff0d2','#d99a4e','#7a4a20'],Electro:['#ffffff','#7be8ff','#2f8dff']};
export const color=el=>COL[el][1];
let cv,cx,P=[],raf=0,last=0,off=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TX={},R=(a,b)=>a+Math.random()*(b-a);
function tex(k,w,h,f){if(!TX[k]){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);TX[k]=c;}return TX[k];}
const rgba=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
const glow=c=>tex('g'+c,64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,rgba(c,1));g.addColorStop(.25,rgba(c,.62));g.addColorStop(.6,rgba(c,.14));g.addColorStop(1,rgba(c,0));x.fillStyle=g;x.fillRect(0,0,64,64);});
const ring=c=>tex('r'+c,192,192,x=>{const g=x.createRadialGradient(96,96,56,96,96,95);g.addColorStop(0,rgba(c,0));g.addColorStop(.72,rgba(c,.28));g.addColorStop(.86,rgba('#ffffff',.95));g.addColorStop(.92,rgba(c,.8));g.addColorStop(1,rgba(c,0));x.fillStyle=g;x.fillRect(0,0,192,192);});
const streak=c=>tex('s'+c,96,12,x=>{const g=x.createLinearGradient(0,0,96,0);g.addColorStop(0,rgba(c,0));g.addColorStop(.75,rgba(c,.85));g.addColorStop(1,'#fff');x.fillStyle=g;x.beginPath();x.moveTo(0,6);x.quadraticCurveTo(70,0,94,5);x.arc(92,6,2.4,-1.5,1.5);x.quadraticCurveTo(70,12,0,6);x.fill();});
const smoke=c=>tex('m'+c,128,128,x=>{for(let i=0;i<14;i++){const a=i*2.4,d=8+i*2,px=64+Math.cos(a)*d,py=64+Math.sin(a)*d,r=24+(i%4)*5,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,rgba(c,.17));g.addColorStop(1,rgba(c,0));x.fillStyle=g;x.fillRect(0,0,128,128);}});
const shard=(c,d)=>tex('d'+c,32,32,x=>{x.fillStyle=c;x.beginPath();x.moveTo(16,1);x.lineTo(28,13);x.lineTo(20,31);x.lineTo(5,22);x.lineTo(6,9);x.fill();x.fillStyle=rgba(d,.65);x.beginPath();x.moveTo(16,1);x.lineTo(14,17);x.lineTo(20,31);x.lineTo(5,22);x.lineTo(6,9);x.fill();});
const leaf=c=>tex('l'+c,48,24,x=>{const g=x.createLinearGradient(0,0,48,24);g.addColorStop(0,'#eaffb0');g.addColorStop(1,c);x.fillStyle=g;x.beginPath();x.moveTo(1,12);x.quadraticCurveTo(20,-6,47,12);x.quadraticCurveTo(20,30,1,12);x.fill();x.strokeStyle='#1e5a2688';x.lineWidth=1.4;x.beginPath();x.moveTo(3,12);x.lineTo(44,12);x.stroke();});
const spark=c=>tex('t'+c,64,64,x=>{x.drawImage(glow(c),12,12,40,40);x.fillStyle='#fff';for(const [a,b] of [[31,4],[4,31]]){x.beginPath();x.moveTo(32-a,32);x.lineTo(32,32-b/ (b>9?1:1));x.lineTo(32+a,32);x.lineTo(32,32+b);x.fill();}});
const slash=c=>tex('c'+c,256,128,x=>{const g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,rgba(c,0));g.addColorStop(.35,rgba(c,.8));g.addColorStop(.6,'#fff');g.addColorStop(.85,rgba(c,.9));g.addColorStop(1,rgba(c,0));x.fillStyle=g;x.beginPath();x.moveTo(4,104);x.quadraticCurveTo(128,-34,252,76);x.quadraticCurveTo(128,14,4,104);x.fill();});
function size(){const r=Math.min(1.5,devicePixelRatio||1);cv.width=innerWidth*r;cv.height=innerHeight*r;cx.setTransform(r,0,0,r,0,0);cv._r=r;}
export function initFx(){cv=document.getElementById('fx');cx=cv.getContext('2d');size();addEventListener('resize',size);}
const go=()=>{if(!raf&&!document.hidden){clearTimeout(off);cv.style.display='block';last=performance.now();raf=requestAnimationFrame(tick);}};
const add=o=>{if(P.length<170)P.push({l:0,vx:0,vy:0,g:0,k:0,a:0,w:0,...o});};
/* pow: 0.5 toque · 1 golpe · 2 legendaria */
export function burst(el,x,y,n=0,pow=1){
 const C=COL[el]||COL.Luz,q=calm?.3:1,N=v=>Math.round(v*Math.min(1.8,pow)*q);
 add({im:glow(C[1]),x,y,s0:70*pow,s1:190*pow,m:.22,add:1});add({im:glow('#ffffff'),x,y,s0:60*pow,s1:20,m:.12,add:1});
 if(pow>=.6)add({im:ring(C[1]),x,y,s0:20,s1:170*pow,m:.38,add:1,ez:1});
 for(let i=N(9);i--;){const a=R(0,6.28),v=R(160,460)*Math.sqrt(pow);add({im:streak(C[i%2]),x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,k:5,m:R(.22,.46),st:R(.5,1),add:1});}
 if(el==='Fuego')for(let i=N(11);i--;)add({im:glow(C[1+i%2]),x:x+R(-20,20),y:y+R(-6,18),vx:R(-45,45),vy:R(-170,-50),k:1.4,m:R(.35,.75),s0:R(24,46),s1:4,add:1});
 if(el==='Fuego'||el==='Oscuridad'||el==='Tierra')for(let i=N(5);i--;)add({im:smoke({Fuego:'#3b2a26',Oscuridad:'#6d1c5a',Tierra:'#8a6a4a'}[el]),x:x+R(-18,18),y:y+R(-10,12),vx:R(-50,50),vy:R(-70,-10),k:1.5,m:R(.6,1),s0:44,s1:R(90,150)*Math.sqrt(pow),a:R(0,6),w:R(-1,1),o:.75});
 if(el==='Tierra'||el==='Agua')for(let i=N(8);i--;)add({im:el==='Agua'?shard('#d9f6ff','#3a9ae0'):shard('#b98a56','#5a3a1e'),x,y,vx:R(-230,230),vy:R(-330,-90),g:950,m:R(.45,.8),s0:R(9,19),s1:6,a:R(0,6),w:R(-9,9)});
 if(el==='Naturaleza')for(let i=N(9);i--;)add({im:leaf(C[1+i%2]),ar:.5,x,y,vx:R(-210,210),vy:R(-230,60),k:2.4,g:150,m:R(.6,1.1),s0:R(16,27),s1:12,a:R(0,6),w:R(-6,6)});
 if(el==='Arcano'||el==='Luz')for(let i=N(9);i--;){const a=R(0,6.28),v=R(50,200);add({im:spark(C[1]),x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(el==='Luz'?50:0),k:2.2,m:R(.4,.9),s0:R(16,36),s1:0,add:1});}
 if(el==='Electro')for(let i=N(4);i--;){const a=R(0,6.28),d=R(45,95)*pow;bolt(x,y,x+Math.cos(a)*d,y+Math.sin(a)*d,.6);}
 go();
}
export function cut(el,x,y,pow=1){const c=(COL[el]||COL.Luz)[1];add({im:slash(c),ar:.5,x,y,s0:80*pow,s1:180*pow,m:.2,a:R(-.9,-.3),add:1,ez:1});go();}
export function bolt(x1,y1,x2,y2,w=1){add({bolt:[x1,y1,x2,y2],m:.24,bw:w});go();}
export function shoot(el,a,b){
 return new Promise(ok=>{
  if(el==='Electro'){bolt(a.x,a.y,b.x,b.y,1.4);setTimeout(()=>{burst(el,b.x,b.y,0,1.1);ok();},90);return;}
  const d=Math.hypot(b.x-a.x,b.y-a.y);add({fly:[a.x,a.y,b.x,b.y],arc:Math.min(46,d*.13),el,x:a.x,y:a.y,m:Math.min(.34,.16+d/2600),hit(){burst(el,b.x,b.y,0,1.1);ok();}});go();
 });
}
export function text(x,y,t,c='#ffffff',kind=''){x=Math.max(46,Math.min(innerWidth-46,x));y=Math.max(104,y);const n=P.filter(p=>p.t&&p.l<.45&&Math.abs(p.x-x)<70&&Math.abs(p.y-y)<70).length;add({t,x:x+n*34*(x>innerWidth*.7?-1:1),y:y+(n%2)*20,c,kind,m:.95});go();}
function jag(x1,y1,x2,y2,w){const n=7,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1;cx.beginPath();cx.moveTo(x1,y1);for(let i=1;i<n;i++){const o=R(-1,1)*Math.min(20,L*.13);cx.lineTo(x1+dx*i/n-dy/L*o,y1+dy*i/n+dx/L*o);}cx.lineTo(x2,y2);cx.lineWidth=w;cx.stroke();}
function tick(t){
 const dt=Math.min(.034,(t-last)/1000);last=t;raf=0;const r0=cv._r;cx.setTransform(r0,0,0,r0,0,0);cx.clearRect(0,0,innerWidth,innerHeight);
 let n=0;const list=P,extra=[];P=extra;
 for(const p of list){
  p.l+=dt;const q=p.l/p.m;
  if(p.fly){
   if(q>=1){p.hit();continue;}const [x1,y1,x2,y2]=p.fly,e=q*q*(3-2*q),px=p.x,py=p.y;p.x=x1+(x2-x1)*e;p.y=y1+(y2-y1)*e-Math.sin(q*3.14)*p.arc;const C=COL[p.el],an=Math.atan2(p.y-py,p.x-px);
   cx.globalCompositeOperation='lighter';cx.globalAlpha=1;cx.drawImage(glow(C[1]),p.x-38,p.y-38,76,76);cx.drawImage(glow('#ffffff'),p.x-15,p.y-15,30,30);
   for(let i=0;i<(calm?0:2);i++)add({im:glow(C[1+i]),x:p.x+R(-5,5),y:p.y+R(-5,5),vx:-Math.cos(an)*60+R(-25,25),vy:-Math.sin(an)*60+R(-25,25),k:2,m:R(.2,.4),s0:R(22,38),s1:3,add:1});
   list[n++]=p;continue;
  }
  if(q>=1)continue;list[n++]=p;
  if(p.bolt){const [a,b,c,d]=p.bolt,w=p.bw;cx.globalCompositeOperation='lighter';cx.lineJoin='round';cx.globalAlpha=(1-q)*.35;cx.strokeStyle='#3aa0ff';jag(a,b,c,d,11*w);cx.globalAlpha=1-q;cx.strokeStyle='#8fefff';jag(a,b,c,d,4*w);cx.strokeStyle='#fff';jag(a,b,c,d,1.8*w);continue;}
  if(p.t){const s=q<.14?2-q/.14:1,big=p.kind==='dmg'?34:p.kind==='heal'?28:19,y=p.y-46*(1-(1-q)**3);cx.globalCompositeOperation='source-over';cx.globalAlpha=q>.65?(1-q)/.35:1;cx.setTransform(r0*s,0,0,r0*s,p.x*r0,y*r0);cx.font=`900 ${big}px ${p.kind?'Inter':'Cinzel'},sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=big*.24;cx.strokeStyle=p.kind==='dmg'?'#8c0f14':'#0c1219';cx.strokeText(p.t,0,0);cx.fillStyle=p.c;cx.fillText(p.t,0,0);cx.setTransform(r0,0,0,r0,0,0);continue;}
  const d=Math.exp(-p.k*dt);p.vx*=d;p.vy=p.vy*d+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;
  cx.globalCompositeOperation=p.add?'lighter':'source-over';
  if(p.st){const v=Math.hypot(p.vx,p.vy),w=Math.min(74,v*.17+8)*p.st,c=p.vx/(v||1),z=p.vy/(v||1);cx.globalAlpha=1-q*q;cx.setTransform(c*r0,z*r0,-z*r0,c*r0,p.x*r0,p.y*r0);cx.drawImage(p.im,-w,-3,w,6);cx.setTransform(r0,0,0,r0,0,0);continue;}
  const e=p.ez?1-(1-q)**3:q,s=p.s0+(p.s1-p.s0)*e,h=s*(p.ar||1);cx.globalAlpha=(p.o||1)*(p.add?1-q:Math.min(1,(1-q)*2));
  if(p.a){const c=Math.cos(p.a)*r0,z=Math.sin(p.a)*r0;cx.setTransform(c,z,-z,c,p.x*r0,p.y*r0);cx.drawImage(p.im,-s/2,-h/2,s,h);cx.setTransform(r0,0,0,r0,0,0);}else cx.drawImage(p.im,p.x-s/2,p.y-h/2,s,h);
 }
 list.length=n;P=n?list.concat(extra):extra;cx.globalAlpha=1;
 if(P.length)go();else{cx.clearRect(0,0,innerWidth,innerHeight);off=setTimeout(()=>{cv.style.display='none';},120);}
}
document.addEventListener('visibilitychange',()=>{if(P.length)go();});
/* Ambiente: unas pocas motas movidas por CSS, que no gastan procesador. */
export const motes=(k,n=9)=>calm?'':`<div class="motes m${k}" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="left:${(i*37+11)%100}%;top:${(i*53+17)%90}%;animation-delay:-${(i*1.7)%9}s;animation-duration:${7+i%4*2}s"></i>`).join('')}</div>`;
