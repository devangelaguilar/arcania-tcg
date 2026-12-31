import {CARD,HERO,KW,rules,ELEMENTS} from './data.js';
import {newGame,apply,think,canPlay,canPower,need,targets,cost,view,viewEvents} from './engine.js';
import {S,save,track,deck,addHist} from './state.js';
import {$,esc,sleep,ACT,card,ava,btn,toast,modal,closeModal,ask,artUrl,elIcon,peek,wasHeld} from './ui.js';
import {sfx,burst,shoot,text,ambient,music,color} from './fx.js';

let B=null; // {v:vista actual, me:0|1, sel, drv, opt, log, busy, st:estadísticas}
export const active=()=>!!B;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T=ms=>sleep(calm?ms/3:ms/(S.fast?1.8:1));

/* opt = {opp:{name,av,hero,deck,hp,max,en,lv}, me:{hero,deck,hp,max}, field, mod, mode, onEnd(win,st) → html} */
export function playLocal(opt){
 const d=deck(),me=opt.me||{hero:d.hero,deck:d.cards};
 const {G,ev}=newGame([{name:'Tú',...me},{...opt.opp}],{first:opt.first??0,mod:opt.mod||{}});
 const q=[];let running=false;
 const run=async()=>{ // la IA actúa paso a paso para que se entienda lo que hace
  if(running)return;running=true;
  while(q.length){await play(viewEvents(q.shift(),0));if(!q.length&&G.over===null&&G.turn===1&&B){await T(380);const r=apply(G,1,think(G,1,opt.opp.lv??1));q.push(r.err?apply(G,1,{a:'end'}).ev:r.ev);}}
  running=false;
 };
 open({me:0,v:view(G,0),opt,drv:{send(m){const r=apply(G,0,m);if(r.err){B.busy=false;draw();toast(r.err,'bad');sfx('no');return;}q.push(r.ev);run();},peek:()=>G}});
 q.push(ev);run();
}
/* Partida en línea: el servidor manda y aquí solo se animan los eventos. */
export function playOnline(init,sock,opt){
 let q=[],run=false;
 const pump=async()=>{if(run)return;run=true;while(q.length&&B){const x=q.shift();if(x.left)B.end=Date.now()+x.left;await play(x.ev,x.res);}run=false;};
 open({me:init.seat,v:init.v,opt:{...opt,online:true,p:init.p},end:Date.now()+init.left,drv:{send:m=>sock.send(JSON.stringify(m)),close:()=>sock.close()}});
 B.busy=false;draw();
 banner(init.v.turn===init.seat?'TU TURNO':'TURNO RIVAL');
 if(init.res)finish(init.res.win,init.res);
 return {push(x){q.push(x);pump();},resync(i){q=[];if(B){B.v=i.v;B.end=Date.now()+i.left;B.busy=false;draw();if(i.res)finish(i.res.win,i.res);}},err(x){if(B){if(x.v)B.v=x.v;B.busy=false;draw();toast(x.err,'bad');}}};
}
function open(b){
 B={sel:null,busy:true,log:[],st:{dmg:0,kill:0,creature:0,spell:0,trick:0,pow:0,syn:0},...b};
 closeModal();document.body.classList.add('fight');
 const el=document.createElement('section');el.id='battle';el.style.setProperty('--bg',`url(../art/f${B.opt.field??0}.webp)`);
 el.innerHTML=`<div class="bbg"></div>
 <div class="hbar foe" id="hf" data-a="bhero"></div>
 <div class="board foe" id="bf"></div>
 <div class="mid"><button class="ic" data-a="bmenu" aria-label="Menú">☰</button><div class="hint" id="hint" aria-live="polite"></div><button class="btn end" id="endb" data-a="bend">Terminar</button></div>
 <div class="board" id="bm" data-a="bdrop"></div>
 <div class="hbar me" id="hm"></div>
 <div class="hand" id="hand"></div>
 <div class="ban" id="ban"></div><div class="show" id="show"></div>`;
 document.body.append(el);ambient(B.opt.field??0);music('battle');
 history.pushState({battle:1},'');
 B.tick=setInterval(clock,500);draw();
}
function shut(){if(!B)return;clearInterval(B.tick);B.drv.close?.();B=null;$('#battle')?.remove();document.body.classList.remove('fight');music('city');ambient(null);}
export function leave(){shut();closeModal();}
addEventListener('popstate',()=>{if(B){history.pushState({battle:1},'');if(!$('.modal'))ACT.bmenu();}});
function clock(){const e=$('#endb');if(!B||!B.opt.online||!e)return;const s=Math.max(0,Math.ceil((B.end-Date.now())/1000));e.dataset.t=s<=30?s:'';e.classList.toggle('hot',s<=10&&mine());}
const mine=()=>B&&B.v.turn===B.me&&B.v.over===null;
const can=()=>mine()&&!B.busy;

/* ---------- dibujo ---------- */
function tok(t,s){
 const me=s===B.me,k=CARD[t.c],sel=B.sel,tg=sel&&sel.tg==='all'+(me?'p':'e')||sel?.list?.includes(t.u)&&!me;
 const ic=t.kw.filter(w=>w!=='escudo'&&!(w==='prisa'&&!t.fresh)).map(w=>KW[w].i);
 return `<div class="tok r${k.rar} ${me&&t.ready&&can()&&t.atk>0?'rdy':''} ${sel?.u===t.u&&sel.k==='atk'?'sel':''} ${tg?'tgt':''} ${t.kw.includes('provocacion')?'prov':''} ${t.sh?'sh':''} ${t.frz?'frz':''} ${t.psn?'psn':''}" style="--h:${ELEMENTS[k.el].hue}" data-u="${t.u}" data-card="${t.c}" data-a="btok" data-v="${s},${t.u}">
 <img src="${artUrl(t.c)}" alt="${k.name}" draggable="false"><i class="kws">${ic.join('')}${t.psn?'<em>☠</em>':''}${t.frz?'<em>❄</em>':''}</i><span class="nm">${k.name}</span>
 <b class="a">${t.atk}</b>${t.def?`<b class="d">${t.def}</b>`:''}<b class="h ${t.hp<t.max?'low':''}">${t.hp}</b></div>`;
}
function bar(s){
 const me=s===B.me,X=B.v.sides[s],h=HERO[X.hid],p=B.opt.p?.[s],av=me?S.avatar:(p?.av||X.av||X.hid);
 const nm=me?(p?.name||'Tú'):esc(p?.name||X.name),pw=Math.max(0,X.hero/X.max*100);
 const traps=X.traps.map(x=>`<i class="trp" ${me?`data-card="${x.c}" data-a="bpeek" data-v="${x.c}"`:''}>${me?elIcon(CARD[x.c].el):'?'}</i>`).join('');
 return `${ava(me?X.hid:av)}<div class="hi"><div class="hn"><b>${nm}</b><small>${me?h.n:`✋${X.hand.length} · ▤${X.deck}`}</small>${traps}</div><div class="hp"><i style="width:${pw}%"></i><span>♥ ${Math.max(0,X.hero)}/${X.max}</span></div></div>
 ${me?`<div class="en" aria-label="Energía ${X.en} de ${X.men}"><b>${X.en}<small>/${X.men}</small></b><span>▤${X.deck}</span></div><button class="pow ${can()&&!canPower(B.v,s)?'on':''} ${B.sel?.k==='pow'?'sel':''}" data-a="bpow" style="--h:${ELEMENTS[h.el].hue}">${elIcon(h.el)}<b>${h.cost}</b></button>`:`<div class="en foe"><b>${X.en}<small>/${X.men}</small></b></div>`}`;
}
function draw(){
 if(!B||!$('#battle'))return;const v=B.v,o=1-B.me,sel=B.sel;
 $('#hf').innerHTML=bar(o);$('#hm').innerHTML=bar(B.me);
 $('#hf').classList.toggle('tgt',!!sel?.list?.includes('hero'));
 for(const [id,s] of [['#bf',o],['#bm',B.me]])$(id).innerHTML=v.sides[s].board.map(t=>tok(t,s)).join('')||`<span class="void">${s===o?'':'Tu mesa'}</span>`;
 $('#bm').classList.toggle('drop',sel?.k==='card'&&!sel.tg);
 const hd=v.sides[B.me].hand,n=hd.length;
 $('#hand').style.setProperty('--n',n);
 $('#hand').innerHTML=hd.map((x,i)=>`<div class="hc ${can()&&!canPlay(v,B.me,x.u)?'ok':''} ${sel?.k==='card'&&sel.u===x.u?'sel':''}" style="--i:${i-(n-1)/2}" data-hu="${x.u}" data-card="${x.c}" data-a="bhand" data-v="${x.u}">${card(x.c,{mini:1,cost:cost(v,CARD[x.c])})}</div>`).join('');
 const e=$('#endb');e.disabled=!can();e.textContent=v.over!==null?'Fin':mine()?'Terminar':'Rival…';
 const idle=can()&&!v.sides[B.me].hand.some(x=>!canPlay(v,B.me,x.u))&&!v.sides[B.me].board.some(t=>t.ready&&t.atk>0);e.classList.toggle('pulse',idle);
 hint();
}
function hint(){
 const h=$('#hint'),s=B.sel;if(!h)return;
 if(s?.k==='card'){const c=CARD[s.c];h.innerHTML=`<b>${c.name}</b> ${rules(c)||c.desc}<em>${s.tg?(s.tg==='alle'?'Toca una criatura rival':'Toca una criatura tuya'):'Toca otra vez para jugarla'}</em>`;}
 else if(s?.k==='pow'){const p=HERO[B.v.sides[B.me].hid];h.innerHTML=`<b>${p.p}</b> ${p.d}<em>${s.tg?(s.tg==='alle'?'Toca una criatura rival':'Toca una criatura tuya'):'Toca otra vez para usarlo'}</em>`;}
 else if(s?.k==='atk')h.innerHTML=`<b>${CARD[s.c].name}</b><em>${s.list.includes('hero')?'Elige objetivo: criatura o héroe rival':'Provocación: debes atacar a la criatura marcada'}</em>`;
 else h.innerHTML=B.v.over!==null?'':mine()?(B.busy?'':'<span>Toca una carta o una criatura con brillo verde</span>'):'<span>Turno del rival</span>';
}
const at=(s,u)=>{const e=u!=null&&u!=='hero'?$(`[data-u="${u}"]`):$(s===B.me?'#hm .ava':'#hf .ava'),r=(e||$('#battle')).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,e};};
function anim(e,c,ms=420){if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),ms);}
function banner(t){const b=$('#ban');if(!b)return;b.textContent=t;anim(b,'on',1100);}
async function reveal(id,label){const s=$('#show');if(!s)return;s.innerHTML=`<div>${label?`<em>${label}</em>`:''}${card(id,{big:1})}</div>`;s.classList.add('on');await T(1050);s.classList.remove('on');}
const log=(t,c='')=>B.log.push([t,c]);

/* ---------- reproducción de eventos ---------- */
async function play(ev,res){
 if(!B)return;const mineS=B.me,st=B.st;B.busy=true;B.sel=null;draw();
 for(const e of ev){
  if(!B)return;const me=e.s===mineS,who=me?'Tú':'Rival';
  switch(e.k){
   case 'snap':B.v=e.v;draw();break;
   case 'turn':B.v.turn=e.s;banner(me?'TU TURNO':'TURNO RIVAL');if(me){sfx('turn');navigator.vibrate?.(20);}log(me?'— Tu turno —':'— Turno rival —','t');draw();await T(650);break;
   case 'draw':break;
   case 'burn':if(me){toast('Mano llena: se quema '+CARD[e.c].name,'bad');}break;
   case 'fat':text(at(e.s).x,at(e.s).y,'-'+e.v);log(`${who}: fatiga, -${e.v} PV`);sfx('hit');break;
   case 'summon':log(`${who} invoca a ${CARD[e.c].name}`);if(me)st.creature++;B.pop=e.u;sfx('summon');await T(60);B.fresh=e;break;
   case 'cast':{const k=CARD[e.c];log(`${who}: ${k.name}`);if(me)st[k.type==='Hechizo'?'spell':'trick']++;if(!me)await reveal(e.c,'El rival lanza');const p=at(e.s),q=e.t?at(null,e.t):at(1-e.s);sfx('play');if(k.type==='Hechizo')await shoot(k.el,p,q);break;}
   case 'settrap':log(`${who} prepara una trampa`);if(me)st.trick++;sfx('play');if(!me)toast('El rival ha preparado una trampa');break;
   case 'trap':log(`¡Trampa! ${CARD[e.c].name} (${who})`);sfx('trap');navigator.vibrate?.([20,30,20]);await reveal(e.c,me?'¡Tu trampa!':'¡Trampa rival!');break;
   case 'fizz':toast('Hechizo anulado');break;
   case 'pow':{const h=HERO[e.h];log(`${who}: poder ${h.p}`);if(me)st.pow++;const p=at(e.s);burst(h.el,p.x,p.y,16,.7);sfx('play');await T(260);break;}
   case 'syn':{const p=at(e.s,e.u);if(me)st.syn++;log(`Resonancia de ${e.el}${e.m>1?' ×'+e.m:''}`);text(p.x,p.y-26,'✦ Resonancia',color(e.el));burst(e.el,p.x,p.y,12,.6);await T(240);break;}
   case 'atk':{
    const a=at(e.s,e.u),b=at(1-e.s,e.t);log(`${CARD[find(e.s,e.u)?.c]?.name||'Criatura'} ataca${e.t==='hero'?' al héroe':' a '+(CARD[find(1-e.s,e.t)?.c]?.name||'')}`);
    if(a.e&&!calm){const d=.55;a.e.style.zIndex=9;a.e.animate([{transform:'none'},{transform:`translateY(${me?12:-12}px) scale(1.08)`,offset:.3},{transform:`translate(${(b.x-a.x)*d}px,${(b.y-a.y)*d}px) scale(1.12)`,offset:.62},{transform:'none'}],{duration:430,easing:'ease-in-out'});}
    await T(150);await shoot(e.el,a,b);break;}
   case 'dmg':{const p=at(e.s,e.u);text(p.x,p.y,'-'+e.v);sfx('hit',e.el);if(e.el)burst(e.el,p.x,p.y,10,.6);anim(p.e,'hit');if(e.u==null){anim($('#battle'),'quake',350);if(!me)st.dmg+=e.v;else navigator.vibrate?.(30);}await T(170);break;}
   case 'heal':{const p=at(e.s);text(p.x+14,p.y,'+'+e.v,'#8dffa8');sfx('heal');await T(180);break;}
   case 'shield':{const p=at(e.s,e.u);text(p.x,p.y,'Escudo','#ffe9a8');sfx('shield');burst('Luz',p.x,p.y,10,.6);await T(200);break;}
   case 'frz':{const p=at(e.s,e.u);text(p.x,p.y,'❄','#bdf0ff');burst('Agua',p.x,p.y,10,.5);await T(140);break;}
   case 'psn':{const p=at(e.s,e.u);text(p.x,p.y,'☠','#b6ff6a');await T(120);break;}
   case 'buff':{const p=at(e.s,e.u);burst('Luz',p.x,p.y,8,.5);await T(90);break;}
   case 'en':break;
   case 'die':{const p=at(e.s,e.u);if(!me)st.kill++;log(`Cae ${CARD[e.c].name} (${me?'tuya':'rival'})`);sfx('die');p.e?.classList.add('dead');burst(CARD[e.c].el,p.x,p.y,18,.9);await T(260);break;}
   case 'over':await T(500);B.v.over=e.w;finish(e.w===mineS,res);return;
  }
  if(e.k==='snap'&&B.fresh){const f=B.fresh;B.fresh=null;const p=at(f.s,f.u);anim(p.e,'pop',500);burst(CARD[f.c].el,p.x,p.y,CARD[f.c].rar>1?34:14,CARD[f.c].rar>1?1.2:.7);if(CARD[f.c].rar===3){anim($('#battle'),'quake',500);await reveal(f.c,'');}await T(260);}
 }
 if(!B)return;B.busy=false;draw();
}
const find=(s,u)=>B.v.sides[s].board.find(t=>t.u===u);

/* ---------- interacción ---------- */
const set=s=>{B.sel=s;sfx('tap');draw();};
const go=m=>{B.sel=null;B.busy=true;draw();B.drv.send(m);};
const deny=t=>{toast(t,'bad');sfx('no');};
ACT.bpeek=v=>{if(!wasHeld())peek(v);};
ACT.bhand=v=>{
 if(wasHeld()||!B)return;const u=+v,h=B.v.sides[B.me].hand.find(x=>x.u===u);if(!h)return;
 if(B.sel?.k==='card'&&B.sel.u===u&&!B.sel.tg)return can()?go({a:'play',u}):deny('Espera a tu turno.');
 if(B.sel?.u===u)return set(null);
 if(!can())return peek(h.c);
 const er=canPlay(B.v,B.me,u);if(er){anim($(`[data-hu="${u}"]`),'hit');deny(er);return;}
 const n=need(CARD[h.c]);set({k:'card',u,c:h.c,tg:n?'all'+n:''});
};
ACT.bdrop=()=>{if(B?.sel?.k==='card'&&!B.sel.tg&&can())go({a:'play',u:B.sel.u});else if(B?.sel)set(null);};
ACT.btok=v=>{
 if(wasHeld()||!B)return;const [s,u]=v.split(',').map(Number),me=s===B.me,sel=B.sel,t=find(s,u);if(!t)return;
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
 if(!B)return;const h=HERO[B.v.sides[B.me].hid];
 if(!can())return toast(`${h.p}: ${h.d}`);
 if(B.sel?.k==='pow')return B.sel.tg?set(null):go({a:'pow'});
 const e=canPower(B.v,B.me);if(e)return deny(`${h.p}: ${e}`);
 set({k:'pow',tg:h.tgt?'all'+h.tgt:''});
};
ACT.bend=()=>{if(can())go({a:'end'});};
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
 sfx(win?'win':'lose');if(win)for(let i=0;i<5;i++)setTimeout(()=>burst('Luz',innerWidth*(.2+Math.random()*.6),innerHeight*(.2+Math.random()*.4),26),i*220);
 setTimeout(()=>modal(`<div class="fin ${win?'w':'l'}"><h2>${win?'¡Victoria!':'Derrota'}</h2>${r.html||''}<div class="gifts">${(r.gifts||[]).map(x=>`<div>${esc(x)}</div>`).join('')}</div>
 <p class="mut">${st.turns} turnos · ${st.dmg} de daño · ${st.kill} bajas</p><div class="row">${btn('Salir','bexit',r.to||'arena','ghost')}${r.again?btn(r.again,'bagain'):''}</div></div>`,{lock:1}),calm?100:850);
 again=r.go;
}
let again=null;
ACT.bexit=v=>{leave();ACT.go(v);};
ACT.bagain=()=>{const f=again;leave();f?.();};
