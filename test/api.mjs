/* Prueba de extremo a extremo de cuentas, guardado, amigos, cambios y partidas.
   Uso: npm run dev:prueba ; node test/api.mjs [url] */
import assert from 'node:assert';
import {think} from '../public/js/engine.js';
import {STARTER,CARD} from '../public/js/data.js';
import {listen,U as UM} from './umbral.mjs';
const srv=await listen();
const B=process.argv[2]||'http://localhost:8799',id=Date.now().toString(36);
class U{
 async r(p,b,h={}){const r=await fetch(B+'/api/'+p,{method:b?'POST':'GET',headers:{origin:B,cookie:this.c||'',...(b?{'content-type':'application/json'}:{}),...h},body:b&&JSON.stringify(b)});const s=r.headers.get('set-cookie');if(s)this.c=s.split(';')[0];return {s:r.status,...await r.json()};}
 ws(p){return new Promise((ok,no)=>{const w=new WebSocket(B.replace('http','ws')+'/api/ws/'+p,{headers:{origin:B,cookie:this.c}});w.q=[];w.onmessage=e=>{const x=JSON.parse(e.data);w.on?w.on(x):w.q.push(x);};w.onopen=()=>ok(w);w.onerror=e=>no(new Error('ws'));});}
}
const save=(x={})=>{const c={};STARTER.forEach(i=>c[i]=(c[i]||0)+1);return {coins:500,essence:0,xp:0,collection:{...c,...x},decks:[{n:'a',hero:'ignar',cards:STARTER}],cur:0};};
const a=new U,b=new U,n1='ta_'+id,n2='tb_'+id;
const em=n=>n+'@prueba.test',P='clave-larga';
let t=Date.now(),x=await a.r('login',{email:' '+em(n1).toUpperCase(),pass:P});assert.equal(x.s,200,JSON.stringify(x));assert.equal(x.me.name,n1);console.log('entrada ms',Date.now()-t);
assert.equal((await b.r('login',{email:em(n2),pass:P})).s,200);
assert.equal((await b.r('login',{email:em(n2),pass:P})).me.created,(await b.r('inbox')).me.created,'volver a entrar es el mismo jugador');
{ // mismo nombre en otra cuenta: no se pisa; y si UMBRAL no guarda la variable, se reconoce por el correo
 UM.noFlags=true;const d=new U,m='x'+id+'@prueba.test';UM.names.set(m,n2);const r1=await d.r('login',{email:m,pass:P});assert.equal(r1.me.name,n2+'-2');
 assert.equal((await d.r('login',{email:m,pass:P})).me.name,n2+'-2');UM.noFlags=false;
 await d.r('login',{email:m,pass:P});const m2='y'+m;UM.flags.set(m2,UM.flags.get(m));UM.names.set(m2,'cambio_'+id);
 assert.equal((await d.r('login',{email:m2,pass:P})).me.created,r1.me.created,'cambiar de correo no pierde la partida');
 x=await d.r('logros',{ids:['aprendiz','duelista','inventado']});assert.deepEqual([x.done.sort(),x.points],[['aprendiz','duelista'],20]);assert.deepEqual((await d.r('logros',{ids:['aprendiz']})).done,['aprendiz']);
 const d2=new U;await d2.r('login',{email:m2,pass:P});assert.equal((await d.r('logros',{ids:['aprendiz']})).again,1,'el pase viejo caduca sin cerrar la sesión');assert.equal((await d.r('inbox')).s,200);
 assert.equal((await d.r('delete',{name:'otro'})).s,400);assert.equal((await d.r('delete',{name:'cambio_'+id})).s,200);console.log('cuenta de UMBRAL y logros: ok');
}
assert.equal((await new U().r('inbox')).s,401);
assert.equal((await a.r('save',{data:save(),ver:0},{origin:'https://malo.example'})).s,403);
assert.equal((await new U().r('login',{email:em(n1),pass:'otra-clave-x'})).s,401);
assert.equal((await a.r('save',{data:save({ifrit:1}),ver:0})).ver,1);
assert.equal((await b.r('save',{data:save({draco:2}),ver:0})).ver,1);
assert.equal((await a.r('save',{data:save(),ver:0})).s,409);
assert.equal((await a.r('save',{data:{...save(),collection:{__proto__x:1}},ver:1})).s,400);
assert.equal((await a.r('trade',{act:'offer',name:n2,give:'ifrit',want:'draco'})).s,400,'exige amistad');
await a.r('friend',{act:'add',name:n2});assert.equal((await b.r('inbox')).friends[0].ok,0);await b.r('friend',{act:'add',name:n1});
assert.equal((await b.r('inbox')).friends[0].ok,1);
x=await a.r('trade',{act:'offer',name:n2,give:'ifrit',want:'draco'});assert.equal(x.save.data.collection.ifrit,0);
assert.equal((await a.r('trade',{act:'offer',name:n2,give:'ifrit',want:'draco'})).s,400,'no se puede ofrecer dos veces la misma');
let tr=(await b.r('inbox')).trades[0];
const two=await Promise.all([b.r('trade',{act:'accept',id:tr.id}),b.r('trade',{act:'accept',id:tr.id})]);
assert.equal(two.filter(r=>r.s===200).length,1,'solo una aceptación simultánea');
x=(await b.r('save')).data.collection;assert.deepEqual([x.draco,x.ifrit],[1,1]);
x=await a.r('grants',{});assert.equal(x.save.data.collection.draco,1);assert.ok(!(await a.r('grants',{})).got);
console.log('cuentas, guardado, amigos e intercambio: ok');
assert.equal((await new U().r('card',{id:'braza',data:{}})).s,401);assert.equal((await a.r('card',{id:'braza',data:{atk:15}})).s,403,'solo edita quien administra');
if(/localhost/.test(B)&&process.env.ADMIN){ // ADMIN=1: da permiso en la base local y prueba el Taller
 const {execSync}=await import('node:child_process');execSync(`node tools/admin.mjs ${n1} --local`);
 const o=CARD.braza;x=await a.r('card',{id:'braza',data:{...o,name:'<b>Brasa',atk:99,hp:-5,cost:3}});assert.equal(x.s,200,JSON.stringify(x));
 const c=(await new U().r('cards')).cards.braza;assert.deepEqual([c.name,c.atk,c.hp,c.cost],['bBrasa',15,1,3]);
 assert.equal((await a.r('card',{id:'no-existe',data:o})).s,404);
 assert.equal((await a.r('card',{id:'braza',data:null})).s,200);assert.ok(!(await new U().r('cards')).cards.braza);console.log('taller: ok');
}
async function playM(ms){ // cada jugador mueve con la IA sobre SU vista
 return Promise.all(ms.map(([u,m])=>new Promise(async(ok,no)=>{const w=await u.ws('match/'+m);let seat,over;const to=setTimeout(()=>no(new Error('partida sin terminar')),60000);
  const act=v=>{if(v.over!==null||v.turn!==seat)return;const g=structuredClone(v);g.sides.forEach(s=>{s.deck=Array(s.deck).fill('x');});w.send(JSON.stringify(think(g,seat,1)));};
  w.on=y=>{if(y.k==='init'){seat=y.seat;assert(y.v.sides[1-seat].hand.every(h=>h===0),'mano rival oculta');act(y.v);}
   if(y.k==='err')no(new Error(y.err));
   if(y.k==='ev'){assert(!y.ev.some(e=>e.k==='draw'&&e.s!==seat&&e.c));const s=y.ev.filter(e=>e.k==='snap').at(-1);if(y.res){clearTimeout(to);w.close();return ok(y.res);}if(s)act(s.v);}};
  w.q.splice(0).forEach(w.on);})));
}
await a.r('challenge',{act:'send',name:n2});const ch=(await b.r('inbox')).challenges[0];
const mt=(await b.r('challenge',{act:'accept',id:ch.id})).match;assert.equal((await a.r('inbox')).challenges[0].st,'go');
let r=await playM([[a,mt],[b,mt]]);assert.equal(r[0].win,!r[1].win);assert.equal(r[0].d,0);console.log('amistoso: ok');
const L=await Promise.all([a.ws('lobby'),b.ws('lobby')]),ids=L.map(w=>new Promise(ok=>w.on=y=>y.k==='match'&&ok(y.id)));L.forEach(w=>w.send('{"a":"queue"}'));
const [m1,m2]=await Promise.all(ids);assert.equal(m1,m2);r=await playM([[a,m1],[b,m2]]);assert.equal(Math.abs(r[0].d),16);assert.equal(r[0].d,-r[1].d);
x=await a.r('inbox');assert.equal(x.me.rating,1000+r[0].d);console.log('clasificatoria: ok',r[0].d);
const l=L[0];const pb=new Promise(ok=>l.on=y=>{if(y.k==='wait')l.send('{"a":"bot"}');if(y.k==='match')ok(y.id);});l.send('{"a":"queue"}');r=await playM([[a,await pb]]);assert(Math.abs(r[0].d)<=9);console.log('campeón del servidor: ok',r[0].d);
const spy=new WebSocket(B.replace('http','ws')+'/api/ws/match/'+mt,{headers:{origin:B,cookie:(await(async()=>{const c=new U;await c.r('login',{email:em('tc_'+id),pass:P});globalThis.c3=c;return c;})()).c}});
await new Promise(ok=>spy.onclose=e=>{assert.equal(e.code,4004);ok();});console.log('un tercero no puede entrar: ok');
assert((await a.r('rank')).top.some(u=>u.name===n1));
for(const [u,n] of [[a,n1],[b,n2],[c3,'tc_'+id]])assert.equal((await u.r('delete',{name:n})).s,200);
assert.equal((await a.r('inbox')).s,401);console.log('borrado: ok');L.forEach(w=>w.close());srv.close();process.exit(0);
