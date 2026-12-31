import {newGame,apply,think,aiDeck,viewEvents,targets} from '../public/js/engine.js';
import {HEROES,deckError,CARDS} from '../public/js/data.js';
import assert from 'node:assert';
const N=+process.argv[2]||3000,W={},P={};let turns=0,first=0,max=0;
for(let g=0;g<N;g++){
 const hs=[0,1].map(()=>HEROES[Math.floor(Math.random()*8)]);
 const mod=[{},{},{haste:1},{hp:15},{spell:1},{en:3},{syn:2}][g%7];
 const decks=hs.map(h=>aiDeck([h.el],[60,25,12,3]));decks.forEach(d=>assert.equal(deckError(d),''));
 const f=g%2,{G}=newGame(hs.map((h,i)=>({name:'x',hero:h.id,deck:decks[i]})),{first:f,mod});
 let k=0;
 while(G.over===null){
  const s=G.turn,m=think(G,s,g%3),r=apply(G,s,m);
  assert(!r.err,JSON.stringify(m)+r.err);assert(++k<3000,'bucle');
  G.sides.forEach(S=>{assert(S.board.length<=5&&S.hand.length<=8&&S.traps.length<=3);S.board.forEach(t=>assert(t.hp>0&&Number.isFinite(t.atk)));});
  const pub=JSON.stringify(viewEvents(r.ev,1-s).filter(e=>e.k==='snap').map(e=>[e.v.sides[s].hand,e.v.sides[s].deck,e.v.sides[s].traps]));
  assert(!/[a-z]/.test(pub),'fuga de cartas: '+pub);
 }
 turns+=G.n;max=Math.max(max,G.n);if(G.over===f)first++;
 hs.forEach((h,i)=>{P[h.id]=(P[h.id]||0)+1;if(G.over===i)W[h.id]=(W[h.id]||0)+1;});
}
console.log('turnos medios',turns/N,'max',max,'gana el primero',first/N);
for(const h in P)console.log(h,(W[h]/P[h]).toFixed(2));
