/* Motor de combate puro: lo usan el navegador (contra la IA) y el servidor (partidas en línea).
   Todo el estado es JSON; cada acción devuelve una lista de eventos que la interfaz anima. */
import {CARD,HERO,SYN} from './data.js';
export const MAXB=5,MAXH=8,MAXT=3;
const clone=x=>JSON.parse(JSON.stringify(x));
export function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const any=a=>a[Math.floor(Math.random()*a.length)];

/* p = [{name,hero,deck,hp?,max?}, …]; mod = modificadores del modo de juego */
export function newGame(p,{first=0,mod={}}={}){
 const G={turn:first,n:0,over:null,uid:1,mod,sides:p.map((x,i)=>{
  const max=x.max||mod.hp||30;
  return {name:x.name,hid:x.hero,av:x.av||null,hero:Math.min(x.hp||max,max),max,en:0,men:(mod.en||0)+(x.en||0),hand:[],deck:shuffle(x.deck),board:[],traps:[],fat:0,pow:false};
 })};
 for(let s=0;s<2;s++)for(let i=0;i<(s===first?4:5);i++)G.sides[s].hand.push({u:G.uid++,c:G.sides[s].deck.pop()});
 const ev=[];startTurn(G,ev);return {G,ev};
}
/* Lo que puede ver cada jugador: nunca la mano, el mazo ni las trampas del rival. */
export function view(G,seat){
 const v=clone(G);
 v.sides.forEach((s,i)=>{s.deck=s.deck.length;if(i!==seat){s.hand=s.hand.map(()=>0);s.traps=s.traps.map(()=>0);}});
 return v;
}
export function viewEvents(ev,seat){return ev.map(e=>e.k==='snap'?{k:'snap',v:view(e.v,seat)}:e.k==='draw'&&e.s!==seat?{k:'draw',s:e.s}:e);}
export function cost(G,k){return Math.max(0,k.cost-(G.mod.spell&&k.type!=='Criatura'?G.mod.spell:0));}

const snap=(G,ev)=>ev.push({k:'snap',v:clone(G)});
function draw(G,s,n,ev){
 const S=G.sides[s];
 for(let i=0;i<n;i++){
  if(!S.deck.length){S.fat++;S.hero-=S.fat;ev.push({k:'fat',s,v:S.fat});continue;}
  const c=S.deck.pop();
  if(S.hand.length>=MAXH){ev.push({k:'burn',s,c});continue;}
  const h={u:G.uid++,c};S.hand.push(h);ev.push({k:'draw',s,c});
 }
}
function face(G,s,v,ev,el){if(v>0){G.sides[s].hero-=v;ev.push({k:'dmg',s,v,el});}}
function heal(G,s,v,ev){const S=G.sides[s],d=Math.min(v,S.max-S.hero);if(d>0){S.hero+=d;ev.push({k:'heal',s,v:d});}}
function hit(G,s,t,v,ev,el){
 if(v<=0)return 0;
 if(t.sh){t.sh=false;ev.push({k:'shield',s,u:t.u});return 0;}
 t.hp-=v;ev.push({k:'dmg',s,u:t.u,v,el});return v;
}
function freeze(G,s,t,ev){t.frz=G.turn===s?2:1;if(G.turn===s)t.ready=false;ev.push({k:'frz',s,u:t.u});}
function poison(s,t,ev){t.psn=true;ev.push({k:'psn',s,u:t.u});}
function bury(G,ev){
 G.sides.forEach((S,s)=>{S.board.filter(t=>t.hp<=0).forEach(t=>ev.push({k:'die',s,u:t.u,c:t.c}));S.board=S.board.filter(t=>t.hp>0);});
}
function buff(t,st){t.atk+=st[0];t.def+=st[1];t.hp+=st[2];t.max+=st[2];}
function grant(t,w){if(w==='escudo')t.sh=true;if(!t.kw.includes(w))t.kw.push(w);if(w==='prisa'&&t.fresh&&!t.frz)t.ready=true;}
function strike(G,s,t,x,ev,el){ // efecto dirigido x sobre la criatura t del bando s
 if(x.dmg)hit(G,s,t,x.dmg,ev,el);
 if(x.frz)freeze(G,s,t,ev);
 if(x.psn)poison(s,t,ev);
}
function effect(G,s,f,ev,el){
 if(!f)return;
 const o=1-s,me=G.sides[s],foe=G.sides[o],live=()=>foe.board.filter(t=>t.hp>0);
 if(f.fa)foe.board.forEach(t=>hit(G,o,t,f.fa,ev,el));
 for(let i=0,used=[];f.rdmg&&i<(f.rn||1);i++){const t=any(live().filter(x=>!used.includes(x.u)));if(t){used.push(t.u);hit(G,o,t,f.rdmg,ev,el);}}
 if(f.rfrz){const t=any(live());if(t)freeze(G,o,t,ev);}
 if(f.frz)live().forEach(t=>freeze(G,o,t,ev));
 if(f.fh)face(G,o,f.fh,ev,el);
 if(f.heal)heal(G,s,f.heal,ev);
 if(f.up)me.board.forEach(t=>{buff(t,f.up);ev.push({k:'buff',s,u:t.u});});
 if(f.sh)me.board.forEach(t=>{t.sh=true;ev.push({k:'buff',s,u:t.u});});
 if(f.draw)draw(G,s,f.draw,ev);
 if(f.en){me.en=Math.min(10,me.en+f.en);ev.push({k:'en',s,v:f.en});}
}
function resonance(G,s,t,ev){
 const S=G.sides[s],el=CARD[t.c].el,mates=S.board.filter(x=>x!==t&&CARD[x.c].el===el);
 if(!mates.length)return;
 const m=(mates.length>1?2:1)*(G.mod.syn||1),o=1-s;
 ev.push({k:'syn',s,u:t.u,el,m,txt:SYN[el]});
 if(el==='Fuego')buff(t,[m,0,0]);
 if(el==='Agua')buff(t,[0,m,2*m]);
 if(el==='Tierra')buff(t,[0,0,m]);
 if(el==='Naturaleza')S.board.forEach(x=>{if(x!==t)buff(x,[0,0,m]);});
 if(el==='Arcano')face(G,o,2*m,ev,el);
 if(el==='Luz')heal(G,s,2*m,ev);
 if(el==='Oscuridad'){face(G,o,2*m,ev,el);heal(G,s,2*m,ev);}
 if(el==='Electro'){const x=any(G.sides[o].board.filter(x=>x.hp>0));if(x)hit(G,o,x,2*m,ev,el);}
}
/* Dispara la primera trampa rival que encaje. Devuelve true si anula la acción. */
function spring(G,s,ons,tok,ev){
 const o=1-s,D=G.sides[o],i=D.traps.findIndex(x=>ons.includes(CARD[x.c].trap.on));
 if(i<0)return false;
 const [x]=D.traps.splice(i,1),k=CARD[x.c],t=k.trap;
 ev.push({k:'trap',s:o,c:x.c});
 if(tok)strike(G,s,tok,t,ev,k.el);
 if(t.fh)face(G,s,t.fh,ev,k.el);
 if(t.heal)heal(G,o,t.heal,ev);
 return !!t.cancel;
}
function startTurn(G,ev){
 const s=G.turn,S=G.sides[s];G.n++;
 S.men=Math.min(10,S.men+1);S.en=Math.min(10,S.men+(G.n===2||G.n===4?1:0)); // compensación por jugar en segundo lugar
 S.pow=false;
 ev.push({k:'turn',s,n:G.n});
 S.board.forEach(t=>{t.ready=!t.frz;t.fresh=false;if(t.psn){t.hp-=2;ev.push({k:'dmg',s,u:t.u,v:2,el:'Naturaleza'});}});
 bury(G,ev);draw(G,s,1,ev);finish(G,ev);snap(G,ev);
}
function finish(G,ev){
 if(G.over!==null)return;
 const a=G.sides[0].hero<=0,b=G.sides[1].hero<=0;
 if(a||b){G.over=a&&b?1-G.turn:a?1:0;ev.push({k:'over',w:G.over});}
}
export function targets(G,s){ // objetivos de ataque legales
 const foe=G.sides[1-s],pr=foe.board.filter(t=>t.kw.includes('provocacion'));
 return pr.length?pr.map(t=>t.u):[...foe.board.map(t=>t.u),'hero'];
}
/* Qué necesita una carta o poder: 'e' criatura rival, 'p' criatura propia, '' nada */
export const need=k=>k.t?'e':k.eq?'p':'';
export function canPlay(G,s,u){
 const S=G.sides[s],h=S.hand.find(x=>x.u===u);if(!h)return 'Esa carta no está en tu mano.';
 const k=CARD[h.c];
 if(S.en<cost(G,k))return `Te faltan ${cost(G,k)-S.en} de energía.`;
 if(k.type==='Criatura'&&S.board.length>=MAXB)return 'Tu mesa está llena (5 criaturas).';
 if(k.type==='Trampa'&&S.traps.length>=MAXT)return 'Ya tienes 3 trampas preparadas.';
 if(k.type==='Trampa'&&S.traps.some(x=>x.c===h.c))return 'Ya tienes esa trampa preparada.';
 if(k.t&&!G.sides[1-s].board.length)return 'No hay criaturas rivales.';
 if(k.eq&&!S.board.length)return 'Necesitas una criatura a la que equipar.';
 return '';
}
export function canPower(G,s){
 const S=G.sides[s],h=HERO[S.hid];
 if(S.pow)return 'Ya usaste tu poder este turno.';
 if(S.en<h.cost)return `El poder cuesta ${h.cost} de energía.`;
 if(h.tgt&&!G.sides[h.tgt==='e'?1-s:s].board.length)return 'No hay criaturas a las que apuntar.';
 return '';
}
export function apply(G,s,m){
 const ev=[],bad=err=>({err,ev:[]});
 if(G.over!==null)return bad('La partida ha terminado.');
 if(!m||typeof m!=='object')return bad('Acción no válida.');
 const S=G.sides[s],F=G.sides[1-s];
 if(m.a==='quit'){G.over=1-s;ev.push({k:'over',w:G.over,quit:s});snap(G,ev);return {ev};}
 if(G.turn!==s)return bad('No es tu turno.');
 if(m.a==='end'){
  S.board.forEach(t=>{t.frz=Math.max(0,(t.frz||0)-1);t.ready=false;});
  G.turn=1-s;startTurn(G,ev);return {ev};
 }
 if(m.a==='play'){
  const e=canPlay(G,s,m.u);if(e)return bad(e);
  const i=S.hand.findIndex(x=>x.u===m.u),k=CARD[S.hand[i].c],nd=need(k);
  const t=nd&&(nd==='e'?F:S).board.find(x=>x.u===m.t);
  if(nd&&!t)return bad('Elige un objetivo válido.');
  S.en-=cost(G,k);S.hand.splice(i,1);
  if(k.type==='Trampa'){S.traps.push({u:G.uid++,c:k.id});ev.push({k:'settrap',s});snap(G,ev);return {ev};}
  if(k.type==='Criatura'){
   const kw=[...(k.kw||[])];if(G.mod.haste&&!kw.includes('prisa'))kw.push('prisa');
   const t={u:G.uid++,c:k.id,atk:k.atk,def:k.def,hp:k.hp,max:k.hp,kw,sh:kw.includes('escudo'),frz:0,psn:false,fresh:true,ready:kw.includes('prisa')};
   S.board.push(t);ev.push({k:'summon',s,u:t.u,c:k.id});snap(G,ev);
   resonance(G,s,t,ev);effect(G,s,k.fx,ev,k.el);
   if(t.hp>0)spring(G,s,['summon'],t,ev);
  }else{
   ev.push({k:'cast',s,c:k.id,t:m.t});
   if(k.type==='Hechizo'&&spring(G,s,['spell'],null,ev))ev.push({k:'fizz',s});
   else if(k.t){strike(G,1-s,t,k.t,ev,k.el);effect(G,s,k.fx,ev,k.el);}
   else if(k.eq){buff(t,k.eq.st);(k.eq.kw||[]).forEach(w=>grant(t,w));ev.push({k:'buff',s,u:t.u});}
   else effect(G,s,k.fx,ev,k.el);
  }
  bury(G,ev);finish(G,ev);snap(G,ev);return {ev};
 }
 if(m.a==='pow'){
  const e=canPower(G,s);if(e)return bad(e);
  const h=HERO[S.hid],o=h.tgt==='e'?1-s:s,t=h.tgt&&G.sides[o].board.find(x=>x.u===m.t);
  if(h.tgt&&!t)return bad('Elige un objetivo válido.');
  S.en-=h.cost;S.pow=true;ev.push({k:'pow',s,h:h.id});
  if(h.t2)strike(G,o,t,h.t2,ev,h.el);
  if(h.st)buff(t,h.st);
  if(h.kw)grant(t,h.kw);
  if(h.st||h.kw)ev.push({k:'buff',s,u:t.u});
  effect(G,s,h.fx,ev,h.el);
  if(h.self)face(G,s,h.self,ev,h.el);
  bury(G,ev);finish(G,ev);snap(G,ev);return {ev};
 }
 if(m.a==='atk'){
  const a=S.board.find(x=>x.u===m.u);
  if(!a||!a.ready||a.atk<=0)return bad('Esa criatura no puede atacar.');
  if(!targets(G,s).includes(m.t))return bad('Debes atacar antes a la criatura con Provocación.');
  const el=CARD[a.c].el,hero=m.t==='hero';a.ready=false;
  ev.push({k:'atk',s,u:a.u,t:m.t,el});
  const stop=spring(G,s,hero?['hero','attack']:['attack'],a,ev);
  if(!stop&&a.hp>0){
   let dealt=0;
   if(hero){dealt=a.atk;face(G,1-s,a.atk,ev,el);}
   else{
    const d=F.board.find(x=>x.u===m.t),w=(x,y)=>x.atk>0?Math.max(1,x.atk-y.def):0;
    const back=w(d,a);
    dealt=hit(G,1-s,d,w(a,d),ev,el);
    const got=hit(G,s,a,back,ev,CARD[d.c].el);
    if(dealt&&a.kw.includes('veneno'))poison(1-s,d,ev);
    if(dealt&&a.kw.includes('congela'))freeze(G,1-s,d,ev);
    if(got&&d.kw.includes('veneno'))poison(s,a,ev);
    if(got&&d.kw.includes('congela'))freeze(G,s,a,ev);
    if(got&&d.kw.includes('robo'))heal(G,1-s,got,ev);
   }
   if(dealt&&a.kw.includes('robo'))heal(G,s,dealt,ev);
  }
  bury(G,ev);finish(G,ev);snap(G,ev);return {ev};
 }
 return bad('Acción no válida.');
}

/* ---------- IA: devuelve su siguiente acción. lv 0 torpe · 1 normal · 2 experta ---------- */
export function think(G,s,lv=1){
 const S=G.sides[s],F=G.sides[1-s],worth=t=>t.atk*1.5+t.hp+t.def+t.kw.length*1.5;
 const best=a=>a.slice().sort((x,y)=>worth(y)-worth(x))[0];
 const ready=S.board.filter(t=>t.ready&&t.atk>0),tg=targets(G,s);
 if(tg.includes('hero')&&ready.length&&ready.reduce((a,t)=>a+t.atk,0)>=F.hero)return {a:'atk',u:ready[0].u,t:'hero'};
 const opts=[];
 for(const h of S.hand){
  if(canPlay(G,s,h.u))continue;
  const k=CARD[h.c],f=k.fx||{},m={a:'play',u:h.u};let v=k.cost*3+k.rar;
  if(k.type==='Criatura')v+=10+(S.board.some(t=>CARD[t.c].el===k.el)?3:0);
  if(f.fh)v+=f.fh>=F.hero?99:1;
  if(k.type==='Hechizo'){
   if(f.heal&&!f.up&&!f.fh&&S.max-S.hero<f.heal)continue;
   if(f.fa)v+=F.board.length*4-7;
   if(f.frz)v+=F.board.length*4-7;
   if((f.up||f.sh)&&!S.board.length)continue;
   if(k.t){const kill=F.board.filter(t=>!t.sh&&t.hp<=(k.t.dmg||0));const t=kill.length?best(kill):best(F.board);m.t=t.u;v+=kill.length?worth(t)*.8:-6;}
  }
  if(k.eq){m.t=(best(S.board.filter(t=>t.ready))||best(S.board)).u;v-=1;}
  if(k.type==='Trampa')v+=2;
  if(v>0)opts.push([v+Math.random()*(lv===0?18:lv===1?6:1),m]);
 }
 if(opts.length){opts.sort((a,b)=>b[0]-a[0]);return opts[0][1];}
 if(!canPower(G,s)){
  const h=HERO[S.hid],m={a:'pow'};
  if(h.tgt)m.t=best(G.sides[h.tgt==='e'?1-s:s].board.filter(t=>h.kw?!t.sh:h.t2?.frz?!t.frz:true))?.u;
  const waste=(h.tgt&&!m.t)||(h.fx?.heal&&S.hero>=S.max)||(h.fx?.rdmg&&!F.board.length)||(h.fx?.draw&&(S.hand.length>=MAXH||!S.deck.length))||(h.self&&S.hero<=3);
  if(!waste)return m;
 }
 for(const a of ready){
  let pick=null,pv=-1e9;
  for(const t of tg){
   let v;
   if(t==='hero')v=a.atk*(F.hero<14?2.2:1.35)+(lv===0?Math.random()*8:0);
   else{
    const d=F.board.find(x=>x.u===t),give=d.sh?0:Math.max(1,a.atk-d.def),take=a.sh||!d.atk?0:Math.max(1,d.atk-a.def);
    v=(give>=d.hp?worth(d)*1.15:give*.8)-(take>=a.hp?worth(a)*.8:take*.4)+(d.kw.includes('provocacion')?3:0)+Math.random()*(lv===0?10:1);
   }
   if(v>pv){pv=v;pick=t;}
  }
  if(pick&&(pv>-4||lv===0))return {a:'atk',u:a.u,t:pick};
 }
 return {a:'end'};
}
/* Mazo temático para la IA. weights = pesos por rareza. */
export function aiDeck(els,weights,size=20){
 const cards=Object.values(CARD).filter(k=>!k.off),out=[],cnt={},curve=[0,3,4,4,3,2,2,1,1,0];
 const roll=()=>{let r=Math.random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<4;i++){r-=weights[i];if(r<=0)return i;}return 0;};
 let guard=0;
 while(out.length<size&&guard++<4000){
  const rar=roll(),el=els?any(els):null;
  const pool=cards.filter(k=>k.rar===rar&&(!el||k.el===el)&&(cnt[k.id]||0)<3&&(guard>900||curve[k.cost]>0)&&(k.type==='Criatura'||out.filter(i=>CARD[i].type!=='Criatura').length<size*.35));
  if(!pool.length)continue;
  const k=any(pool);out.push(k.id);cnt[k.id]=(cnt[k.id]||0)+1;curve[k.cost]--;
 }
 while(out.length<size)out.push(any(cards.filter(k=>k.rar===0)).id);
 return out;
}
