import {CARD,HERO,rules,ELEMENTS} from './data.js';
import {newGame,apply,think,canPlay,canPower,need,targets,cost,view,viewEvents} from './engine.js';
import {S,save,track,deck,addHist} from './state.js';
import {$,esc,ACT,card,ava,btn,toast,modal,closeModal,ask,thumb,ic,elIcon,peek,wasHeld} from './ui.js';
import {sfx,burst,cut,shoot,text,motes,music,color} from './fx.js';

let B=null; // {v:vista actual, me:0|1, sel, drv, opt, log, busy, st:estadísticas}
export const active=()=>!!B;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Pausa entre animaciones. Tocar la pantalla durante el turno rival las acelera (B.hurry). */
let wake=null;
const T=ms=>new Promise(ok=>{ms=calm?ms/3:ms/(S.fast?2:1)/(B?.hurry?4:1);const t=setTimeout(f,ms);function f(){clearTimeout(t);wake=null;ok();}wake=f;});
document.addEventListener('pointerdown',()=>{if(B&&!B.fin&&B.v.turn!==B.me){B.hurry=true;wake?.();}});

/* opt = {opp:{name,av,hero,deck,hp,max,en,lv}, me:{hero,deck,hp,max}, field, mod, mode, onEnd(win,st) → html} */
export function playLocal(opt){
 const d=deck(),me=opt.me||{hero:d.hero,deck:d.cards};
 const {G,ev}=newGame([{name:'Tú',...me},{...opt.opp}],{first:opt.first??0,mod:opt.mod||{}});
 const q=[];let running=false;
 const run=async()=>{ // la IA actúa paso a paso para que se entienda lo que hace
  if(running)return;running=true;
  while(q.length){await play(viewEvents(q.shift(),0));if(!q.length&&G.over===null&&G.turn===1&&B){await T(90);const r=apply(G,1,think(G,1,opt.opp.lv??1));q.push(r.err?apply(G,1,{a:'end'}).ev:r.ev);}}
  running=false;
 };
 open({me:0,v:view(G,0),opt,drv:{send(m){const r=apply(G,0,m);if(r.err){busy(false);draw();toast(r.err,'bad');sfx('no');return;}q.push(r.ev);run();},peek:()=>G}});
 q.push(ev);run();
}
/* Partida en línea: el servidor manda y aquí solo se animan los eventos. */
export function playOnline(init,sock,opt){
 let q=[],run=false;
 const pump=async()=>{if(run)return;run=true;while(q.length&&B){const x=q.shift();if(x.left)B.end=Date.now()+x.left;await play(x.ev,x.res);}run=false;};
 open({me:init.seat,v:init.v,opt:{...opt,online:true,p:init.p},end:Date.now()+init.left,drv:{send:m=>sock.send(JSON.stringify(m)),close:()=>sock.close()}});
 busy(false);draw();
 banner(init.v.turn===init.seat?'Tu turno':'Turno rival',init.v.turn===init.seat);
 if(init.res)finish(init.res.win,init.res);
 return {push(x){q.push(x);pump();},resync(i){q=[];if(B){B.v=i.v;B.end=Date.now()+i.left;busy(false);draw();if(i.res)finish(i.res.win,i.res);}},err(x){if(B){if(x.v)B.v=x.v;busy(false);draw();toast(x.err,'bad');}}};
}
function open(b){
 B={sel:null,busy:true,log:[],st:{dmg:0,kill:0,creature:0,spell:0,trick:0,pow:0,syn:0},...b};
 closeModal();document.body.classList.add('fight');
 const el=document.createElement('section');el.id='battle';el.style.setProperty('--bg',`url(../art/f${B.opt.field??0}.webp)`);
 el.innerHTML=`<div class="bbg"></div>${motes(B.opt.field??0,8)}
 <div class="hbar foe" id="hf" data-a="bhero"></div>
 <div class="board foe" id="bf"></div>
 <div class="mid"><button class="ic" data-a="bmenu" aria-label="Menú">${ic('ajustes')}</button><div class="hint" id="hint" aria-live="polite"></div><button class="btn end" id="endb" data-a="bend">Terminar</button></div>
 <div class="board" id="bm" data-a="bdrop"></div>
 <div class="hbar me" id="hm"></div>
 <div class="hand" id="hand"></div>
 <div class="ban" id="ban"></div><div class="show" id="show"></div>`;
 document.body.append(el);music('battle');
 history.pushState({battle:1},'');
 B.tick=setInterval(clock,500);draw();
}
function shut(){if(!B)return;clearInterval(B.tick);B.drv.close?.();B=null;$('#battle')?.remove();document.body.classList.remove('fight');music('city');}
export function leave(){shut();closeModal();}
addEventListener('popstate',()=>{if(B){history.pushState({battle:1},'');if(!$('.modal'))ACT.bmenu();}});
function clock(){const e=$('#endb');if(!B||!B.opt.online||!e)return;const s=Math.max(0,Math.ceil((B.end-Date.now())/1000));e.dataset.t=s<=30?s:'';e.classList.toggle('hot',s<=10&&mine());}
const mine=()=>B&&B.v.turn===B.me&&B.v.over===null;
const can=()=>mine()&&!B.busy;

/* ---------- dibujo: solo toca lo que cambió ---------- */
const was=new WeakMap();
const put=(el,h)=>{if(was.get(el)!==h){was.set(el,h);el.innerHTML=h;}};
const cls=(el,c)=>{if(el.dataset.c!==c){el.dataset.c=c;el.className=c+(el._fx?' '+el._fx:'');}};
function keyed(box,list,mk){ // list=[{u,c,h,at}]
 const old=new Map();for(const e of [...box.children])e.dataset.k?old.set(e.dataset.k,e):e.remove();
 const x0=new Map();if(old.size&&!calm&&old.size!==list.length)old.forEach((e,k)=>x0.set(k,e.offsetLeft));
 list.forEach((o,i)=>{let e=old.get(''+o.u);if(e)old.delete(''+o.u);else{e=document.createElement('div');e.dataset.k=o.u;mk(e,o);}cls(e,o.c);put(e,o.h);if(o.st)for(const k in o.st)if(e.style.getPropertyValue(k)!==''+o.st[k])e.style.setProperty(k,o.st[k]);if(box.children[i]!==e)box.insertBefore(e,box.children[i]||null);});
 old.forEach(e=>e.remove());
 if(x0.size)for(const e of box.children){const a=x0.get(e.dataset.k);if(a==null)continue;const d=a-e.offsetLeft;if(Math.abs(d)>2)e.animate([{translate:d+'px 0'},{translate:'0 0'}],{duration:180,easing:'ease-out'});}
}
function tok(t,s){
 const me=s===B.me,k=CARD[t.c],sel=B.sel,tg=sel&&sel.tg==='all'+(me?'p':'e')||sel?.list?.includes(t.u)&&!me;
 const kw=t.kw.filter(w=>w!=='escudo'&&!(w==='prisa'&&!t.fresh));
 return {u:t.u,id:t.c,s,st:{'--h':ELEMENTS[k.el].hue},
  c:`tok r${k.rar}${me&&t.ready&&mine()&&t.atk>0?' rdy':''}${sel?.u===t.u&&sel.k==='atk'?' sel':''}${tg?' tgt':''}${t.kw.includes('provocacion')?' prov':''}${t.sh?' sh':''}${t.frz?' frz':''}${t.psn?' psn':''}`,
  h:`<div class="tim"><img src="${thumb(t.c)}" alt="${k.name}" draggable="false"></div><span class="nm">${k.name}</span><i class="kws">${kw.map(w=>ic(w,'k-'+w)).join('')}</i>${t.psn?`<i class="sts">${ic('veneno')}</i>`:''}<b class="a">${t.atk}</b>${t.def?`<b class="d">${t.def}</b>`:''}<b class="h${t.hp<t.max?' low':''}">${Math.max(0,t.hp)}</b>`};
}
function bar(s){
 const me=s===B.me,X=B.v.sides[s],h=HERO[X.hid],p=B.opt.p?.[s],av=me?X.hid:(p?.av||X.av||X.hid),hp=Math.max(0,X.hero);
 const nm=me?(p?.name||h.n):esc(p?.name||X.name);
 const traps=X.traps.map(x=>`<i class="trp" ${me?`data-card="${x.c}" data-a="bpeek" data-v="${x.c}"`:''}>${me?elIcon(CARD[x.c].el):'?'}</i>`).join('');
 const pips=`<div class="pips2" role="img" aria-label="Energía ${X.en} de ${X.men}">${Array.from({length:Math.max(X.men,X.en)},(_,i)=>`<i class="${i<X.en?'on':''}"></i>`).join('')}<b>${X.en}</b></div>`;
 return `<div class="por">${ava(av)}<b class="${hp<=X.max*.3?'low':''}">${hp}</b></div><div class="hi"><div class="hn"><b>${nm}</b><small>${me?'':ic('mano')+X.hand.length+' '}${ic('mazo')}${X.deck}</small>${traps}</div><div class="hp"><i style="transform:scaleX(${hp/X.max})"></i></div>${pips}</div>
 ${me?`<button class="pow" data-a="bpow" style="--h:${ELEMENTS[h.el].hue}" aria-label="${h.p}: ${h.d}">${elIcon(h.el)}<b>${h.cost}</b></button>`:''}`;
}
const busy=x=>{B.busy=x;$('#battle')?.setAttribute('aria-busy',x);};
function draw(){
 if(!B||!$('#battle'))return;const v=B.v,o=1-B.me,sel=B.sel,ok=can();
 put($('#hf'),bar(o));put($('#hm'),bar(B.me));
 $('#hf').classList.toggle('tgt',!!sel?.list?.includes('hero'));
 const pw=$('#hm .pow');pw.classList.toggle('on',mine()&&!canPower(v,B.me));pw.classList.toggle('sel',sel?.k==='pow');
 for(const [id,s] of [['#bf',o],['#bm',B.me]])keyed($(id),v.sides[s].board.map(t=>tok(t,s)),(e,t)=>{e.dataset.u=t.u;e.dataset.card=t.id;e.dataset.a='btok';e.dataset.v=s+','+t.u;});
 $('#bm').classList.toggle('drop',sel?.k==='card'&&!sel.tg);
 const hd=v.sides[B.me].hand,n=hd.length;
 $('#hand').style.setProperty('--n',n);
 keyed($('#hand'),hd.map((x,i)=>({u:'h'+x.u,x,st:{'--i':i-(n-1)/2},c:`hc${mine()&&!canPlay(v,B.me,x.u)?' ok':''}${sel?.k==='card'&&sel.u===x.u?' sel':''}`,h:card(x.c,{mini:1,cost:cost(v,CARD[x.c])})})),(e,{x})=>{e.dataset.hu=x.u;e.dataset.card=x.c;e.dataset.a='bhand';e.dataset.v=x.u;if(!calm)e.animate([{translate:'60px 90px',opacity:0},{translate:'0 0',opacity:1}],{duration:240,easing:'ease-out'});});
 const e=$('#endb'),lab=v.over!==null?'Fin':mine()?'Terminar':'Rival';e.disabled=!mine();if(e.textContent!==lab)e.textContent=lab;
 e.classList.toggle('pulse',ok&&!hd.some(x=>!canPlay(v,B.me,x.u))&&!v.sides[B.me].board.some(t=>t.ready&&t.atk>0));
 hint();
}
function hint(){
 const h=$('#hint'),s=B.sel;if(!h)return;let t='';
 if(s?.k==='card'){const c=CARD[s.c];t=`<div><b>${c.name}</b> ${rules(c)||c.desc}<em>${s.tg?(s.tg==='alle'?'Elige una criatura rival':'Elige una criatura tuya'):'Toca otra vez para jugarla'}</em></div>`;}
 else if(s?.k==='pow'){const p=HERO[B.v.sides[B.me].hid];t=`<div><b>${p.p}</b> ${p.d}<em>${s.tg?(s.tg==='alle'?'Elige una criatura rival':'Elige una criatura tuya'):'Toca otra vez para usarlo'}</em></div>`;}
 else if(s?.k==='atk')t=`<div><b>${CARD[s.c].name}</b><em>${s.list.includes('hero')?'Elige a quién atacar':'Debe atacar a quien tiene Provocación'}</em></div>`;
 else if(B.v.over===null&&!mine())t='<span>Toca para acelerar</span>';
 else if(mine()&&B.v.n<=2)t='<span>Lo que brilla se puede usar</span>';
 put(h,t);
}
const at=(s,u)=>{const e=u!=null&&u!=='hero'?$(`[data-u="${u}"]`):$(s===B.me?'#hm .por':'#hf .por'),r=(e||$('#battle')).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,e};};
const shake=(e,p=5)=>{if(e&&!calm)e.animate([{translate:'0'},{translate:`${-p}px ${p/3}px`},{translate:`${p}px ${-p/3}px`},{translate:`${-p/2}px`},{translate:'0'}],{duration:230});};
const flash=e=>{if(!e||calm)return;const f=document.createElement('i');f.className='fl0';e.append(f);setTimeout(()=>f.remove(),200);};
function anim(e,c,ms){if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove(c),ms);}
function banner(t,me){const b=$('#ban');if(!b)return;b.innerHTML=`<span>${t}</span>`;b.dataset.me=me?1:'';anim(b,'on',900);}
async function reveal(id,label,ms=620){const s=$('#show');if(!s)return;s.innerHTML=`<div>${label?`<em>${label}</em>`:''}${card(id,{big:1})}</div>`;s.classList.add('on');await T(ms);s.classList.remove('on');}
const log=(t,c='')=>B.log.push([t,c]);

/* ---------- reproducción de eventos ---------- */
async function play(ev,res){
 if(!B)return;const mineS=B.me,st=B.st;busy(true);B.sel=null;
 for(let i=0;i<ev.length;i++){
  const e=ev[i];if(!B)return;const me=e.s===mineS,who=me?'Tú':'Rival',nx=ev[i+1]?.k;
  const tk=e.u!=null&&e.s!=null?find(e.s,e.u):null;
  switch(e.k){
   case 'snap':B.v=e.v;draw();break;
   case 'turn':B.v.turn=e.s;B.hurry=false;banner(me?'Tu turno':'Turno rival',me);if(me){sfx('turn');navigator.vibrate?.(20);}log(me?'— Tu turno —':'— Turno rival —','t');draw();await T(me?120:320);break;
   case 'burn':if(me)toast('Mano llena: se quema '+CARD[e.c].name,'bad');break;
   case 'fat':{const p=at(e.s);text(p.x,p.y,'-'+e.v,'#fff','dmg');log(`${who}: fatiga, -${e.v} PV`);sfx('hit');break;}
   case 'summon':log(`${who} invoca a ${CARD[e.c].name}`);if(me)st.creature++;sfx('summon');B.fresh=e;break;
   case 'cast':{const k=CARD[e.c];log(`${who}: ${k.name}`);if(me)st[k.type==='Hechizo'?'spell':'trick']++;if(!me)await reveal(e.c,'El rival lanza');sfx('play');const p=at(e.s),q=e.t?at(null,e.t):k.type==='Hechizo'&&!k.t&&!k.fx?.fh&&!k.fx?.fa?p:at(1-e.s);if(k.type==='Hechizo'&&q!==p)await shoot(k.el,me?{x:innerWidth/2,y:innerHeight*.86}:p,q);else if(k.eq)burst(k.el,q.x,q.y,0,.8);break;}
   case 'settrap':log(`${who} prepara una trampa`);if(me)st.trick++;sfx('play');if(!me)toast('El rival ha preparado una trampa');break;
   case 'trap':log(`¡Trampa! ${CARD[e.c].name} (${who})`);sfx('trap');navigator.vibrate?.([20,30,20]);await reveal(e.c,me?'¡Tu trampa!':'¡Trampa rival!',760);break;
   case 'fizz':toast('Hechizo anulado');break;
   case 'pow':{const h=HERO[e.h];log(`${who}: poder ${h.p}`);if(me)st.pow++;const p=at(e.s);burst(h.el,p.x,p.y,0,.8);sfx('play');if(!me)toast(`${h.n}: ${h.p}`);await T(me?60:200);break;}
   case 'syn':{const p=at(e.s,e.u);if(me)st.syn++;log(`Resonancia de ${e.el}${e.m>1?' ×'+e.m:''}`);text(p.x,p.y-34,'Resonancia',color(e.el));burst(e.el,p.x,p.y,0,.55);break;}
   case 'atk':{
    const a=at(e.s,e.u),b=at(1-e.s,e.t);log(`${CARD[tk?.c]?.name||'Criatura'} ataca${e.t==='hero'?' al héroe':' a '+(CARD[find(1-e.s,e.t)?.c]?.name||'')}`);
    if(tk)tk.ready=false;draw();
    if(a.e&&!calm){const dx=b.x-a.x,dy=b.y-a.y,z=me?1:-1;a.e.style.zIndex=20;const n=a.e.animate([{transform:'none',easing:'ease-out'},{transform:`translateY(${z*16}px) scale(1.12)`,offset:.28,easing:'ease-in'},{transform:`translate(${dx*.82}px,${dy*.82}px) scale(1.08) rotate(${dx>0?5:-5}deg)`,offset:.55,easing:'ease-out'},{transform:'none'}],{duration:S.fast?270:390});n.onfinish=()=>{a.e.style.zIndex='';};}
    if(CARD[tk?.c]&&S.sound)sfx('tap');await T(calm?60:205);cut(e.el,b.x,b.y,e.t==='hero'?1.3:1);break;}
   case 'dmg':{const p=at(e.s,e.u);text(p.x,p.y,'-'+e.v,'#fff','dmg');sfx('hit',e.el);if(e.el)burst(e.el,p.x,p.y,0,e.u==null?1.1:.8);flash(p.e);shake(p.e);
    if(e.u==null){B.v.sides[e.s].hero-=e.v;if(e.v>=5)shake($('#battle'),7);if(!me)st.dmg+=e.v;else navigator.vibrate?.(30);}else if(tk)tk.hp-=e.v;
    draw();if(nx!=='dmg')await T(110);break;}
   case 'heal':{const p=at(e.s);text(p.x+12,p.y,'+'+e.v,'#9dffb0','heal');B.v.sides[e.s].hero+=e.v;draw();sfx('heal');break;}
   case 'shield':{const p=at(e.s,e.u);text(p.x,p.y,'Bloqueado','#ffe39a');if(tk)tk.sh=false;draw();sfx('shield');burst('Luz',p.x,p.y,0,.7);await T(90);break;}
   case 'frz':{const p=at(e.s,e.u);if(tk)tk.frz=1;draw();burst('Agua',p.x,p.y,0,.6);break;}
   case 'psn':{const p=at(e.s,e.u);if(tk)tk.psn=true;draw();burst('Naturaleza',p.x,p.y,0,.45);break;}
   case 'buff':{const p=at(e.s,e.u);burst('Luz',p.x,p.y,0,.5);break;}
   case 'die':{const p=at(e.s,e.u);if(!me)st.kill++;log(`Cae ${CARD[e.c].name} (${me?'tuya':'rival'})`);sfx('die');if(p.e){p.e._fx='dead';p.e.classList.add('dead');}burst(CARD[e.c].el,p.x,p.y,0,1.1);if(nx!=='die')await T(170);break;}
   case 'over':await T(350);B.v.over=e.w;finish(e.w===mineS,res);return;
  }
  if(e.k==='snap'&&B.fresh){const f=B.fresh,k=CARD[f.c];B.fresh=null;const p=at(f.s,f.u);if(p.e&&!calm)p.e.animate([{transform:'scale(1.7) translateY(-26px)',opacity:0},{transform:'scale(.94)',opacity:1,offset:.6},{transform:'none'}],{duration:260,easing:'ease-in'});
   const boss=k.rar===3;if(boss)await reveal(f.c,'',800);await T(calm?40:120);burst(k.el,p.x,p.y+14,0,[.6,.75,1.1,2][k.rar]);if(k.rar>1)shake($('#battle'),boss?9:4);await T(f.s===mineS?20:170);}
 }
 if(!B)return;busy(false);draw();
}
const find=(s,u)=>B.v.sides[s].board.find(t=>t.u===u);

/* ---------- interacción ---------- */
const set=s=>{B.sel=s;sfx('tap');draw();};
const go=m=>{B.sel=null;busy(true);B.drv.send(m);if(B?.opt.online)draw();};
const deny=t=>{toast(t,'bad');sfx('no');};
/* Un toque mientras termina tu propia animación no se pierde: se ejecuta en cuanto acaba. */
const later=f=>{if(!mine()||!B.busy)return false;const b0=B;let n=0;clearInterval(b0.lt);b0.lt=setInterval(()=>{if(B!==b0||n++>40)clearInterval(b0.lt);else if(!b0.busy){clearInterval(b0.lt);if(mine())f();}},35);return true;};
ACT.bpeek=v=>{if(!wasHeld())peek(v);};
ACT.bhand=v=>{
 if(wasHeld()||!B||later(()=>ACT.bhand(v)))return;const u=+v,h=B.v.sides[B.me].hand.find(x=>x.u===u);if(!h)return;
 if(B.sel?.k==='card'&&B.sel.u===u&&!B.sel.tg)return can()?go({a:'play',u}):deny('Espera a tu turno.');
 if(B.sel?.u===u)return set(null);
 if(!can())return peek(h.c);
 const er=canPlay(B.v,B.me,u);if(er){shake($(`[data-hu="${u}"]`));deny(er);return;}
 const n=need(CARD[h.c]);set({k:'card',u,c:h.c,tg:n?'all'+n:''});
};
ACT.bdrop=()=>{if(B?.sel?.k==='card'&&!B.sel.tg&&can())go({a:'play',u:B.sel.u});else if(B?.sel)set(null);};
ACT.btok=v=>{
 if(wasHeld()||!B||later(()=>ACT.btok(v)))return;const [s,u]=v.split(',').map(Number),me=s===B.me,sel=B.sel,t=find(s,u);if(!t)return;
 if(!can())return peek(t.c);
 if(sel?.tg){if(sel.tg==='all'+(me?'p':'e'))return go(sel.k==='pow'?{a:'pow',t:u}:{a:'play',u:sel.u,t:u});return set(null);}
 if(me){
  if(sel?.k==='card')return ACT.bdrop();
  if(sel?.u===u)return set(null);
  if(!t.ready||t.atk<=0)return deny(t.frz?'Está congelada.':t.fresh?'Recién invocada: atacará en tu próximo turno.':t.atk<=0?'No tiene ataque.':'Ya atacó este turno.');
  return set({k:'atk',u,c:t.c,list:targets(B.v,B.me)});
 }
 if(sel?.k==='atk'){if(!sel.list.includes(u))return deny('Hay una criatura con Provocación.');return go({a:'atk',u:sel.u,t:u});}
 peek(t.c);
};
ACT.bhero=()=>{if(B?.sel?.k==='atk'&&can()){if(!B.sel.list.includes('hero'))return deny('Hay una criatura con Provocación.');go({a:'atk',u:B.sel.u,t:'hero'});}else if(B){const h=HERO[B.v.sides[1-B.me].hid];toast(`Poder rival — ${h.p}: ${h.d}`);}};
ACT.bpow=()=>{
 if(!B||later(ACT.bpow))return;const h=HERO[B.v.sides[B.me].hid];
 if(!can())return toast(`${h.p}: ${h.d}`);
 if(B.sel?.k==='pow')return B.sel.tg?set(null):go({a:'pow'});
 const e=canPower(B.v,B.me);if(e)return deny(`${h.p}: ${e}`);
 set({k:'pow',tg:h.tgt?'all'+h.tgt:''});
};
ACT.bend=()=>{if(B&&later(ACT.bend))return;if(can())go({a:'end'});};
ACT.bmenu=()=>{if(!B)return;modal(`<h2>Combate</h2><div class="log">${B.log.slice(-60).reverse().map(([t,c])=>`<div class="${c}">${esc(t)}</div>`).join('')||'Aún no ha pasado nada.'}</div>
 <div class="row">${btn(S.fast?'Velocidad: rápida':'Velocidad: normal','bfast','','ghost')}${B.v.over===null?btn('Rendirse','bquit','','ghost bad'):''}${btn('Seguir','close')}</div>`);};
ACT.bfast=()=>{S.fast=!S.fast;save();ACT.bmenu();};
ACT.bquit=async()=>{if(await ask('¿Rendirte?','La partida contará como derrota.','Rendirme','Seguir')&&B){
 if(B.opt.online)B.drv.send({a:'quit'});else{B.v.over=1;finish(false);}}};

function finish(win,res){
 if(!B||B.fin)return;B.fin=true;B.busy=true;B.sel=null;draw();
 const st=B.st,o=B.opt;st.turns=B.v.n;st.hp=B.v.sides[B.me].hero/B.v.sides[B.me].max;
 for(const k of ['dmg','kill','creature','spell','trick','pow','syn'])track(k,st[k]);
 track('battle',1);if(win)track('win',1);
 S.stats[win?'wins':'losses']++;
 if(!o.me){const d=deck();d[win?'w':'l']=(d[win?'w':'l']||0)+1;}
 addHist({m:o.mode,o:o.p?.[1-B.me]?.name||o.opp?.name||'Rival',w:win?1:0,t:st.turns,k:o.me?'Mazo especial':deck().n});
 const r=o.onEnd(win,st,res)||{};save();
 sfx(win?'win':'lose');if(win)for(let i=0;i<5;i++)setTimeout(()=>burst('Luz',innerWidth*(.2+Math.random()*.6),innerHeight*(.2+Math.random()*.4),0,1.4),i*200);
 setTimeout(()=>modal(`<div class="fin ${win?'w':'l'}"><h2>${win?'¡Victoria!':'Derrota'}</h2>${r.html||''}<div class="gifts">${(r.gifts||[]).map(x=>`<div>${esc(x)}</div>`).join('')}</div>
 <p class="mut">${st.turns} turnos · ${st.dmg} de daño · ${st.kill} bajas</p><div class="row">${btn('Salir','bexit',r.to||'arena','ghost')}${r.again?btn(r.again,'bagain'):''}</div></div>`,{lock:1}),calm?100:600);
 again=r.go;
}
let again=null;
ACT.bexit=v=>{leave();ACT.go(v);};
ACT.bagain=()=>{const f=again;leave();f?.();};
