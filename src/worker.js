import {CARD,HERO,cleanCard} from '../public/js/data.js';
import {umbral,wake,seal,unseal,Down} from './umbral.js';
import {loadPlayer,startMatch,syncCards} from './rooms.js';
export {Lobby,Match} from './rooms.js';

const FLAG='arcania.cuenta';
const now=()=>Date.now(),DAY=864e5,enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const rand=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
class Err extends Error{constructor(m,s=400){super(m);this.s=s;}}
const need=(v,m,s)=>{if(!v)throw new Err(m,s);return v;};
const json=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store',...h}});
const cookie=(t,age)=>({'set-cookie':`arc=${t}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`});

/* El guardado lo escribe el cliente: aquí se valida la forma, no la economía. */
function checkSave(d){
 need(d&&typeof d==='object'&&!Array.isArray(d),'Partida no válida.');
 need(d.collection&&typeof d.collection==='object','Partida no válida.');
 for(const k in d.collection)need(Object.hasOwn(CARD,k)&&Number.isInteger(d.collection[k])&&d.collection[k]>=0&&d.collection[k]<1000,'Colección no válida.');
 for(const k of ['coins','essence','xp'])need(Number.isInteger(d[k])&&d[k]>=0&&d[k]<1e9,'Partida no válida.');
 const s=JSON.stringify(d);need(s.length<120000,'Partida demasiado grande.',413);return s;
}
export default {
 async fetch(req,env,ctx){
  const url=new URL(req.url),path=url.pathname;
  if(!path.startsWith('/api/'))return env.ASSETS.fetch(req);
  try{
   const o=req.headers.get('origin');
   if(req.method!=='GET'||req.headers.get('upgrade'))need(o===url.origin,'Origen no permitido.',403);
   return await route(req,env,url,path.slice(5),ctx);
  }catch(e){
   if(e instanceof Err)return json({err:e.message},e.s);
   if(e instanceof Down)return json({err:'UMBRAL no responde ahora mismo. Prueba en un minuto.'},502);
   console.error(e);return json({err:'Error del servidor. Inténtalo de nuevo.'},500);
  }
 }
};
async function limit(db,k,max,ms){
 k=await sha(k);const t=now();
 const r=await db.prepare('INSERT INTO attempts(k,n,exp) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN exp<?3 THEN 1 ELSE n+1 END, exp=CASE WHEN exp<?3 THEN ?2 ELSE exp END RETURNING n').bind(k,t+ms,t).first();
 need(r.n<=max,'Demasiados intentos. Espera unos minutos.',429);
}
async function session(db,uid,pase){
 const t=rand(32);
 await db.batch([db.prepare('INSERT INTO sessions(tok,uid,exp,pt) VALUES(?,?,?,?)').bind(await sha(t),uid,now()+60*DAY,await seal(t,pase)),
  db.prepare('DELETE FROM sessions WHERE exp<?').bind(now()),db.prepare('DELETE FROM attempts WHERE exp<?').bind(now())]);
 return cookie(t,60*86400);
}
const pub=u=>({name:u.name,avatar:u.avatar,title:u.title,rating:u.rating,wins:u.wins,losses:u.losses,created:u.created,...(u.admin?{admin:1}:{})});

async function route(req,env,url,p,ctx){
 const db=env.DB,q=(s,...a)=>db.prepare(s).bind(...a),ip=req.headers.get('cf-connecting-ip')||'local';
 let b={};
 if(req.method==='POST'){
  need((req.headers.get('content-type')||'').startsWith('application/json'),'Formato no válido.',415);
  const t=await req.text();need(t.length<130000,'Petición demasiado grande.',413);
  try{b=JSON.parse(t);}catch{throw new Err('Formato no válido.');}
  need(b&&typeof b==='object','Formato no válido.');
 }
 const R=req.method+' '+p;
 if(R==='GET umbral'){const on=!!env.UMBRAL_GAME_KEY;if(on)ctx.waitUntil(wake(env));return json({on});} // la despierta mientras el jugador escribe
 if(R==='POST login'){
  need(env.UMBRAL_GAME_KEY,'Las cuentas todavía no están activadas. Tu partida sigue guardada en este dispositivo.',503);
  const email=typeof b.email==='string'?b.email.trim().toLowerCase():'';
  need(email&&email.length<255&&typeof b.pass==='string'&&b.pass&&b.pass.length<=128,'Escribe tu correo y tu contraseña de UMBRAL.');
  await limit(db,'log'+ip+email,10,6e5);await limit(db,'logip'+ip,60,6e5);
  const a=await umbral(env,'/auth/token',{body:{email,password:b.pass}});
  need(a.status!==429,'UMBRAL pide esperar unos minutos antes de volver a intentarlo.',429);
  need(a.status===200&&a.data.playerToken,'Correo o contraseña de UMBRAL incorrectos, o cuenta sin verificar.',401);
  const token=a.data.playerToken,st=await umbral(env,'/state',{token}),known=st.data?.flags?.[FLAG],mail=await sha('arcania-correo:'+email);
  let u=typeof known==='string'&&await q('SELECT * FROM users WHERE link=?',known).first()||await q('SELECT * FROM users WHERE mail=?',mail).first();
  const base=(String(a.data.username||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,24)||'jugador').padEnd(3,'_');
  if(u){
   await q('UPDATE OR IGNORE users SET mail=? WHERE id=?',mail,u.id).run();
   if(u.name!==base){const r=await q('UPDATE OR IGNORE users SET name=?,lc=? WHERE id=? RETURNING *',base,base.toLowerCase(),u.id).first();u=r||u;}
  }else for(let n=1;!u&&n<50;n++){
   const name=n===1?base:base.slice(0,21)+'-'+n;
   u=await q('INSERT INTO users(name,lc,link,mail,created) VALUES(?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING *',name,name.toLowerCase(),rand(16),mail,now()).first()
    ||await q('SELECT * FROM users WHERE mail=?',mail).first(); // dos entradas a la vez
  }
  need(u,'No se pudo crear tu jugador. Inténtalo de nuevo.',500);
  if(known!==u.link)await umbral(env,'/flags',{token,body:{key:FLAG,value:u.link}}).catch(()=>{});
  return json({me:pub(u)},200,await session(db,u.id,token));
 }
 if(R==='GET cards')return json({cards:await syncCards(env,true)});
 if(R==='GET rank'){
  const r=await q('SELECT name,avatar,title,rating,wins,losses FROM users WHERE wins+losses>0 ORDER BY rating DESC,wins DESC LIMIT 50').all();
  return json({top:r.results});
 }
 await syncCards(env);
 /* ---- A partir de aquí hace falta sesión ---- */
 const tok=(req.headers.get('cookie')||'').match(/(?:^|;\s*)arc=([0-9a-f]{64})/)?.[1];
 const th=tok&&await sha(tok);
 const me=need(th&&await q('SELECT u.*,s.pt FROM sessions s JOIN users u ON u.id=s.uid WHERE s.tok=? AND s.exp>?',th,now()).first(),'Inicia sesión.',401);
 const other=async n=>need(await q('SELECT * FROM users WHERE lc=?',String(n||'').toLowerCase()).first(),'No existe ningún jugador con ese nombre.',404);
 const areFriends=async id=>!!await q('SELECT 1 FROM friends WHERE ok=1 AND ((a=?1 AND b=?2) OR (a=?2 AND b=?1))',me.id,id).first();
 const lp=async id=>{try{return await loadPlayer(env,id);}catch(e){throw new Err(id===me.id?'Necesitas un mazo de 20 cartas guardado en la nube.':'El otro jugador no tiene un mazo listo.');}};
 /* Cambia cartas en el guardado del servidor. Falla si otro dispositivo guardó entre medias. */
 const moveCards=async delta=>{
  const s=need(await q('SELECT * FROM saves WHERE uid=?',me.id).first(),'Primero guarda tu partida en la nube.');
  const d=JSON.parse(s.data);
  for(const [c,v] of delta){d.collection[c]=(d.collection[c]||0)+v;need(d.collection[c]>=0,`No tienes «${CARD[c].name}».`);}
  const r=await q('UPDATE saves SET data=?,ver=ver+1,updated=? WHERE uid=? AND ver=?',JSON.stringify(d),now(),me.id,s.ver).run();
  need(r.meta.changes,'Tu partida cambió en otro dispositivo. Inténtalo de nuevo.',409);
  return {data:d,ver:s.ver+1};
 };
 if(R==='POST logout'){await q('DELETE FROM sessions WHERE tok=?',th).run();return json({},200,cookie('',0));}
 if(R==='POST delete'){
  await limit(db,'del'+me.id,10,6e5);
  need(String(b.name||'').trim().toLowerCase()===me.lc,'El nombre no coincide.');
  const i=me.id;
  /* Devuelve a los demás las cartas que tuvieran retenidas en ofertas hacia esta cuenta. */
  await db.batch([q("INSERT INTO grants(uid,card,why) SELECT a,give,'Oferta cancelada' FROM trades WHERE b=? AND st='open'",i),
   q('DELETE FROM trades WHERE a=?1 OR b=?1',i),q('DELETE FROM friends WHERE a=?1 OR b=?1',i),q('DELETE FROM challenges WHERE a=?1 OR b=?1',i),
   q('DELETE FROM grants WHERE uid=?',i),q('DELETE FROM saves WHERE uid=?',i),q('DELETE FROM sessions WHERE uid=?',i),q('DELETE FROM users WHERE id=?',i)]);
  return json({},200,cookie('',0));
 }
 if(R==='GET save'){const s=await q('SELECT * FROM saves WHERE uid=?',me.id).first();return json(s?{data:JSON.parse(s.data),ver:s.ver,updated:s.updated}:{ver:0});}
 if(R==='POST save'){
  const d=checkSave(b.data),v=b.ver|0;
  const r=v===0?await q('INSERT INTO saves VALUES(?,?,1,?) ON CONFLICT DO NOTHING',me.id,d,now()).run():await q('UPDATE saves SET data=?,ver=ver+1,updated=? WHERE uid=? AND ver=?',d,now(),me.id,v).run();
  if(!r.meta.changes)return json({err:'conflict'},409);
  return json({ver:v+1});
 }
 if(R==='POST logros'){ // lleva a UMBRAL los logros que falten; los que no existan allí se saltan
  need(Array.isArray(b.ids)&&b.ids.length<=60&&b.ids.every(x=>typeof x==='string'),'Logros no válidos.');
  if(!me.pt)return json({again:1});
  await limit(db,'ach'+me.id,30,36e5);
  const token=await unseal(tok,me.pt),s=await umbral(env,'/state',{token});
  if(s.status===401){await q('UPDATE sessions SET pt=NULL WHERE tok=?',th).run();return json({again:1});} // entró en otro dispositivo: ese es el que informa
  need(s.status===200,'UMBRAL pide esperar.',429);
  const all=new Map(s.data.achievements.map(x=>[x.slug,x])),mine=[...new Set(b.ids)].filter(x=>all.has(x)),done=mine.filter(x=>all.get(x).unlocked);
  await Promise.all(mine.filter(x=>!all.get(x).unlocked).map(async x=>{if((await umbral(env,'/unlocks',{token,body:{achievement:x}})).status===200)done.push(x);}));
  return json({done,points:done.reduce((n,x)=>n+(all.get(x).points||0),0)});
 }
 if(R==='POST card'){ // Taller: solo la cuenta administradora
  need(me.admin,'Solo quien administra el juego puede editar cartas.',403);
  need(Object.hasOwn(CARD,b.id),'Esa carta no existe.',404);
  if(b.data){need(typeof b.data==='object','Carta no válida.');await q('INSERT INTO cards(id,data,updated) VALUES(?1,?2,?3) ON CONFLICT(id) DO UPDATE SET data=?2,updated=?3',b.id,JSON.stringify(cleanCard(b.data)),now()).run();}
  else await q('DELETE FROM cards WHERE id=?',b.id).run();
  return json({cards:await syncCards(env,true)});
 }
 if(R==='POST profile'){
  need(Object.hasOwn(CARD,b.avatar)||Object.hasOwn(HERO,b.avatar),'Avatar no válido.');
  need(typeof b.title==='string'&&/^[\p{L} ]{0,28}$/u.test(b.title),'Título no válido.');
  await q('UPDATE users SET avatar=?,title=? WHERE id=?',b.avatar,b.title,me.id).run();return json({});
 }
 if(R==='GET inbox'){
  const t=now(),i=me.id;
  const [,f,c,tr,g]=await db.batch([q('UPDATE users SET seen=? WHERE id=?',t,i),
   q('SELECT u.name,u.avatar,u.title,u.rating,u.wins,u.losses,(u.seen>?2) AS online,f.ok,(f.a=?1) AS mine FROM friends f JOIN users u ON u.id=CASE WHEN f.a=?1 THEN f.b ELSE f.a END WHERE f.a=?1 OR f.b=?1 ORDER BY f.ok,online DESC,u.name',i,t-60000),
   q("SELECT c.id,c.st,(c.a=?1) AS mine,u.name FROM challenges c JOIN users u ON u.id=CASE WHEN c.a=?1 THEN c.b ELSE c.a END WHERE (c.a=?1 OR c.b=?1) AND c.created>?2 AND c.st IN('open','go')",i,t-3e5),
   q("SELECT t.id,t.give,t.want,(t.a=?1) AS mine,u.name FROM trades t JOIN users u ON u.id=CASE WHEN t.a=?1 THEN t.b ELSE t.a END WHERE (t.a=?1 OR t.b=?1) AND t.st='open' ORDER BY t.id DESC",i),
   q('SELECT id,card,why FROM grants WHERE uid=?',i)]);
  return json({me:pub(me),friends:f.results,challenges:c.results,trades:tr.results,grants:g.results});
 }
 if(R==='POST friend'){
  const u=await other(b.name);need(u.id!==me.id,'Ese eres tú.');
  const f=await q('SELECT * FROM friends WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)',me.id,u.id).first();
  if(b.act==='add'){
   await limit(db,'fr'+me.id,40,36e5);
   if(!f)await q('INSERT INTO friends(a,b) VALUES(?,?)',me.id,u.id).run();
   else if(f.b===me.id)await q('UPDATE friends SET ok=1 WHERE a=? AND b=?',f.a,f.b).run();
  }else if(b.act==='remove'&&f)await q('DELETE FROM friends WHERE a=? AND b=?',f.a,f.b).run();
  return json({});
 }
 if(R==='POST challenge'){
  if(b.act==='send'){
   const u=await other(b.name);need(await areFriends(u.id),'Primero tenéis que ser amigos.');
   await lp(me.id);await limit(db,'ch'+me.id,30,36e5);
   await db.batch([q("UPDATE challenges SET st='x' WHERE a=? AND st='open'",me.id),q('INSERT INTO challenges(id,a,b,created) VALUES(?,?,?,?)',rand(12),me.id,u.id,now())]);
   return json({});
  }
  const c=need(await q('SELECT * FROM challenges WHERE id=? AND created>?',String(b.id),now()-3e5).first(),'El desafío ha caducado.',404);
  if(b.act==='accept'){
   need(c.b===me.id,'Ese desafío no es para ti.',403);
   const ps=[await lp(c.a),await lp(c.b)];
   const r=await q("UPDATE challenges SET st='go' WHERE id=? AND st='open'",c.id).run();need(r.meta.changes,'El desafío ya no está disponible.',409);
   await startMatch(env,c.id,'friendly',ps);return json({match:c.id});
  }
  need(c.a===me.id||c.b===me.id,'No permitido.',403);
  await q("UPDATE challenges SET st='x' WHERE id=?",c.id).run();return json({});
 }
 if(R==='POST trade'){
  if(b.act==='offer'){
   const u=await other(b.name);need(await areFriends(u.id),'Primero tenéis que ser amigos.');
   need(Object.hasOwn(CARD,b.give)&&Object.hasOwn(CARD,b.want)&&b.give!==b.want,'Elige dos cartas distintas.');
   need(CARD[b.give].rar===CARD[b.want].rar,'Solo se intercambian cartas de la misma rareza.');
   need((await q("SELECT COUNT(*) n FROM trades WHERE a=? AND st='open'",me.id).first()).n<5,'Tienes 5 ofertas abiertas. Cancela alguna antes.');
   const s=await moveCards([[b.give,-1]]);
   await q('INSERT INTO trades(a,b,give,want,created) VALUES(?,?,?,?,?)',me.id,u.id,b.give,b.want,now()).run();
   return json({save:s});
  }
  const t=need(await q("SELECT * FROM trades WHERE id=? AND st='open'",b.id|0).first(),'Esa oferta ya no existe.',404);
  if(b.act==='accept'){
   need(t.b===me.id,'Esa oferta no es para ti.',403);
   const r=await q("UPDATE trades SET st='ok' WHERE id=? AND st='open'",t.id).run();need(r.meta.changes,'Esa oferta ya no existe.',409);
   let s;try{s=await moveCards([[t.want,-1],[t.give,1]]);}catch(e){await q("UPDATE trades SET st='open' WHERE id=?",t.id).run();throw e;}
   await q('INSERT INTO grants(uid,card,why) VALUES(?,?,?)',t.a,t.want,'Intercambio con '+me.name).run();
   return json({save:s});
  }
  need(t.a===me.id||t.b===me.id,'No permitido.',403);
  const r=await q("UPDATE trades SET st='x' WHERE id=? AND st='open'",t.id).run();
  if(r.meta.changes)await q('INSERT INTO grants(uid,card,why) VALUES(?,?,?)',t.a,t.give,t.a===me.id?'Oferta cancelada':me.name+' rechazó tu oferta').run();
  return json({});
 }
 if(R==='POST grants'){
  const g=(await q('DELETE FROM grants WHERE uid=? RETURNING card,why',me.id).all()).results;
  if(!g.length)return json({});
  try{return json({got:g,save:await moveCards(g.map(x=>[x.card,1]))});}
  catch(e){await db.batch(g.map(x=>q('INSERT INTO grants(uid,card,why) VALUES(?,?,?)',me.id,x.card,x.why)));throw e;}
 }
 const ws=p.match(/^ws\/(lobby|match\/([0-9a-f]{24}))$/);
 if(ws){
  need(req.headers.get('upgrade')==='websocket','Se esperaba WebSocket.',426);
  const h=new Headers(req.headers);h.set('x-uid',String(me.id));
  const st=ws[2]?env.MATCH.get(env.MATCH.idFromName(ws[2])):env.LOBBY.get(env.LOBBY.idFromName('main'));
  return st.fetch(new Request(req,{headers:h}));
 }
 throw new Err('No encontrado.',404);
}
