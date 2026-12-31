import {DurableObject} from 'cloudflare:workers';
import {CARD,HERO,HEROES,deckError,applyEdits} from '../public/js/data.js';
import {newGame,apply,think,view,viewEvents,aiDeck} from '../public/js/engine.js';

const TURN=75e3;
/* Ediciones del Taller: se releen como mucho cada 20 s, o al momento con force. */
let edits={},read=0;
export async function syncCards(env,force){
 if(force||Date.now()-read>20e3){const r=await env.DB.prepare('SELECT id,data FROM cards').all();edits={};for(const x of r.results)if(Object.hasOwn(CARD,x.id))edits[x.id]=JSON.parse(x.data);applyEdits(edits);read=Date.now();}
 return edits;
}
/* Mazo y héroe salen del guardado en la nube, no de lo que diga el cliente al conectarse. */
export async function loadPlayer(env,uid){
 const u=await env.DB.prepare('SELECT u.id,u.name,u.avatar,u.rating,s.data FROM users u LEFT JOIN saves s ON s.uid=u.id WHERE u.id=?').bind(uid).first();
 const d=u?.data?JSON.parse(u.data):null,k=d?.decks?.[d.cur];
 if(!k)throw new Error('Sin mazo');
 const e=deckError(k.cards,d.collection);if(e)throw new Error(e);
 return {uid:u.id,name:u.name,av:u.avatar,rating:u.rating,deck:k.cards,hero:Object.hasOwn(HERO,k.hero)?k.hero:'ignar'};
}
export async function startMatch(env,id,mode,ps){await env.MATCH.get(env.MATCH.idFromName(id)).init(id,mode,ps);}
const newId=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
const send=(ws,o)=>{try{ws.send(JSON.stringify(o));}catch{}};
const up=()=>{const p=new WebSocketPair();return [p[0],p[1]];};

export class Lobby extends DurableObject{
 async fetch(req){
  const uid=+req.headers.get('x-uid'),[c,s]=up();
  this.ctx.getWebSockets('u'+uid).forEach(w=>{try{w.close(4000,'Conectado en otro lugar');}catch{}});
  this.ctx.acceptWebSocket(s,['u'+uid]);s.serializeAttachment({uid,q:false});
  return new Response(null,{status:101,webSocket:c});
 }
 async webSocketMessage(ws,msg){
  await syncCards(this.env);let m;try{m=JSON.parse(msg);}catch{return;}
  const a=ws.deserializeAttachment();
  if(m.a==='leave'){ws.serializeAttachment({...a,q:false});return;}
  if(m.a!=='queue'&&m.a!=='bot')return;
  if(m.a==='bot'&&!a.q)return;
  let me;
  try{me=await loadPlayer(this.env,a.uid);}catch(e){return send(ws,{err:e.message});}
  if(m.a==='bot'){
   if(!ws.deserializeAttachment().q)return; // emparejado mientras se cargaba el mazo
   ws.serializeAttachment({...a,q:false});
   const h=HEROES[Math.floor(Math.random()*8)],lv=me.rating>1275?2:1,w=me.rating>1400?[25,35,28,12]:me.rating>1150?[45,33,17,5]:[62,27,9,2];
   return this.pair([ws],[me,{uid:0,bot:lv,name:'Campeón de '+h.el,av:h.id,rating:me.rating,hero:h.id,deck:aiDeck([h.el,HEROES[Math.floor(Math.random()*8)].el],w)}]);
  }
  /* Se elige el rival de rango más próximo que siga esperando; sin await entre buscar y marcar. */
  const opp=this.ctx.getWebSockets().map(w=>[w,w.deserializeAttachment()]).filter(([w,x])=>w!==ws&&x.q&&x.uid!==a.uid&&w.readyState===1).sort((x,y)=>Math.abs(x[1].me.rating-me.rating)-Math.abs(y[1].me.rating-me.rating))[0];
  if(!opp){ws.serializeAttachment({...a,q:true,me:{rating:me.rating}});return send(ws,{k:'wait'});}
  opp[0].serializeAttachment({...opp[1],q:false});ws.serializeAttachment({...a,q:false});
  try{await this.pair([opp[0],ws],[await loadPlayer(this.env,opp[1].uid),me]);}
  catch(e){send(opp[0],{err:'No se pudo crear la partida.'});send(ws,{err:'No se pudo crear la partida.'});}
 }
 async pair(wss,ps){const id=newId();await startMatch(this.env,id,'ranked',ps);wss.forEach(w=>send(w,{k:'match',id}));}
 webSocketClose(ws){try{ws.close();}catch{}}
}

export class Match extends DurableObject{
 async load(){await syncCards(this.env);return this.m||(this.m=await this.ctx.storage.get('m'));}
 async keep(){await this.ctx.storage.put('m',this.m);}
 async init(id,mode,ps){
  if(await this.load())return;
  const {G}=newGame(ps,{first:Math.random()<.5?0:1});
  this.m={id,mode,G,p:ps.map(({deck,...x})=>x),miss:[0,0],end:Date.now()+TURN+15e3,done:false};
  this.bots();
  await this.keep();await this.ctx.storage.setAlarm(this.m.end);
 }
 info(seat){const m=this.m;return {k:'init',seat,mode:m.mode,v:view(m.G,seat),p:m.p.map(x=>({name:x.name,av:x.av,rating:x.rating,bot:!!x.bot})),left:m.end-Date.now(),res:m.res?.[seat]};}
 async fetch(req){
  const m=await this.load(),uid=+req.headers.get('x-uid'),seat=m?m.p.findIndex(x=>x.uid===uid):-1;
  const [c,s]=up();
  if(seat<0){s.accept();s.close(4004,'Partida no encontrada');return new Response(null,{status:101,webSocket:c});}
  this.ctx.getWebSockets('s'+seat).forEach(w=>{try{w.close(4000,'Conectado en otro lugar');}catch{}});
  this.ctx.acceptWebSocket(s,['s'+seat]);s.serializeAttachment({seat});
  send(s,this.info(seat));
  return new Response(null,{status:101,webSocket:c});
 }
 bots(){ // juega el turno completo del rival controlado por el servidor
  const G=this.m.G,ev=[];let n=0;
  while(G.over===null&&this.m.p[G.turn].bot&&n++<60){
   const s=G.turn,r=apply(G,s,think(G,s,this.m.p[s].bot));
   if(r.err)ev.push(...apply(G,s,{a:'end'}).ev);else ev.push(...r.ev);
  }
  return ev;
 }
 async webSocketMessage(ws,msg){
  if(typeof msg!=='string'||msg.length>300)return;
  const m=await this.load();if(!m)return ws.close(4004,'Partida no encontrada');
  let a;try{a=JSON.parse(msg);}catch{return;}
  const {seat}=ws.deserializeAttachment();
  if(a?.a==='ping')return send(ws,{k:'pong'});
  const r=apply(m.G,seat,a);
  if(r.err)return send(ws,{k:'err',err:r.err,v:view(m.G,seat)});
  m.miss[seat]=0;await this.push(r.ev,seat);
 }
 async push(ev){
  const m=this.m,turned=()=>ev.some(e=>e.k==='turn');
  ev.push(...this.bots());
  if(turned())m.end=Date.now()+TURN+Math.min(25e3,ev.length*350); // margen para ver las animaciones
  if(m.G.over!==null){await this.finish();}
  await this.keep();
  await this.ctx.storage.setAlarm(m.done?Date.now()+6e5:m.G.over!==null?Date.now()+2e4:m.end);
  for(const s of [0,1])for(const w of this.ctx.getWebSockets('s'+s))send(w,{k:'ev',ev:viewEvents(ev,s),left:m.end-Date.now(),res:m.res?.[s]});
 }
 async finish(){
  const m=this.m;if(m.done)return;
  const [a,b]=m.p,w=m.G.over,d=[0,0];
  if(m.mode==='ranked'){
   const e=1/(1+10**((b.rating-a.rating)/400)),K=a.bot||b.bot?16:32,x=Math.round(K*((w===0?1:0)-e));
   d[0]=x;d[1]=-x;
  }
  const q=[this.env.DB.prepare('INSERT INTO matches VALUES(?,?,?,?,?,?,?,?,?)').bind(m.id,m.mode,a.uid,b.uid,w,d[0],d[1],m.G.n,Date.now())];
  if(m.mode==='ranked')m.p.forEach((p,i)=>{if(p.uid)q.push(this.env.DB.prepare('UPDATE users SET rating=MAX(0,rating+?),wins=wins+?,losses=losses+? WHERE id=?').bind(d[i],w===i?1:0,w===i?0:1,p.uid));});
  m.res=d.map((x,i)=>({win:w===i,d:x,rating:Math.max(0,m.p[i].rating+x)}));
  /* El INSERT con id único hace que un reintento no sume los puntos dos veces. */
  try{await this.env.DB.batch(q);m.done=true;}catch(e){if(/UNIQUE/.test(String(e)))m.done=true;else console.error(e);}
 }
 async alarm(){
  const m=await this.load();if(!m)return;
  if(m.done){this.ctx.getWebSockets().forEach(w=>{try{w.close(1000);}catch{}});this.m=null;await this.ctx.storage.deleteAll();return;}
  if(m.G.over!==null){await this.finish();await this.keep();await this.ctx.storage.setAlarm(Date.now()+(m.done?6e5:3e4));return;}
  if(Date.now()<m.end-500){await this.ctx.storage.setAlarm(m.end);return;}
  const s=m.G.turn,r=apply(m.G,s,{a:++m.miss[s]>=2?'quit':'end'});
  await this.push(r.ev);
 }
 webSocketClose(ws){try{ws.close();}catch{}}
}
