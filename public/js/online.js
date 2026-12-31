import {CARD,CARDS,RAR,tier,TIERS,deckError} from './data.js';
import * as st from './state.js';
import {S,owned,award,save,deck} from './state.js';
import {$,esc,sleep,ACT,card,ava,btn,toast,modal,closeModal,ask,gifts} from './ui.js';
import {V,render,cur} from './views.js';
import {playOnline,active,leave} from './battle.js';
import {sfx} from './fx.js';

const CK='arcania_cloud';let C=null;try{C=JSON.parse(localStorage.getItem(CK));}catch{} // {name,ver,dirty}
let me=null,box=null,state='load',tm=0,tab='rank',top=null;
const keep=()=>C?localStorage.setItem(CK,JSON.stringify(C)):localStorage.removeItem(CK);
async function api(p,b){
 let r;try{r=await fetch('/api/'+p,b?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}:{});}catch{throw Object.assign(new Error('Sin conexión.'),{off:1});}
 const j=await r.json().catch(()=>({err:'El servidor no responde.'}));
 if(!r.ok)throw Object.assign(new Error(j.err||'Error'),{st:r.status});return j;
}
const run=f=>async(...a)=>{try{await f(...a);}catch(e){toast(e.message,'bad');sfx('no');}};

/* ---------- guardado en la nube ---------- */
let pushing=null;
export function push(){return pushing||(pushing=(async()=>{
 try{while(me&&C?.dirty){C.dirty=false;try{const r=await api('save',{data:S,ver:C.ver});C.ver=r.ver;keep();}
  catch(e){C.dirty=true;keep();if(e.st===409){await conflict();continue;}throw e;}}}
 finally{pushing=null;}logros();})());}
/* Los títulos conseguidos son logros en la cuenta de UMBRAL. */
let wait=0;
async function logros(){
 if(!me||!C||Date.now()<wait)return;const ids=st.TITLES.filter(t=>t[2]()).map(t=>slug(t[0]));if(ids.every(x=>C.ach?.includes(x)))return;
 wait=Date.now()+6e5;try{const r=await api('logros',{ids});if(!C)return;if(r.done){C.ach=r.done;C.pts=r.points;keep();}}catch{}
}
async function conflict(){
 const s=await api('save');if(!s.ver){C.ver=0;return;}
 if(await ask('Dos partidas distintas',`En la nube hay otra partida (${sum(s.data)}). En este dispositivo tienes ${sum(S)}. ¿Con cuál sigues? La otra se perderá.`,'Usar la nube','Usar este dispositivo')){take(s);}
 else{C.ver=s.ver;C.dirty=true;keep();}
}
const sum=d=>`nivel ${Math.floor(d.xp/100)+1}, ${Object.values(d.collection).filter(Boolean).length} cartas, ${d.coins} monedas`;
function take(s){st.replace(s.data);C.ver=s.ver;C.dirty=false;keep();render();}
st.hooks.saved=()=>{if(!C)return;C.dirty=true;keep();if(!me)return;clearTimeout(tm);tm=setTimeout(()=>push().catch(()=>{}),5000);};
st.hooks.profile=()=>{if(me)api('profile',{avatar:S.avatar,title:S.title}).catch(()=>{});};
async function enter(r){
 me=r.me;state='in';st.hooks.admin=!!me.admin;
 const s=await api('save');
 if(!s.ver){C={name:me.name,ver:s.ver||0,dirty:true};keep();await push();}
 else if(C?.name===me.name&&C.ver===s.ver){if(C.dirty)await push();}
 else if(C?.name===me.name&&!C.dirty)take(s);
 else{const had=S.stats.wins+S.stats.losses+S.stats.packs>0;C={name:me.name,ver:s.ver,dirty:false};if(had)await conflict();else take(s);await push();}
 st.hooks.profile();await poll();
}
async function poll(){
 if(!me||document.hidden||active()||$('#open'))return;
 try{const x=await api('inbox');me=x.me;box=x;state='in';st.hooks.admin=!!me.admin;
  if(x.grants.length&&!$('.modal')){await push();const g=await api('grants',{});if(g.save){take(g.save);gifts(g.got.map(y=>`${CARD[y.card].name} — ${y.why}`),'Cartas recibidas');}}
  const go=x.challenges.find(c=>c.st==='go'&&c.mine&&!seen.has(c.id));if(go){seen.add(go.id);join(go.id,'Amistoso');}
  const ch=x.challenges.find(c=>c.st==='open'&&!c.mine&&!seen.has(c.id));if(ch&&!$('.modal')){seen.add(ch.id);sfx('turn');modal(`<h2>¡Desafío!</h2><p>${esc(ch.name)} quiere combatir contigo.</p><div class="row">${btn('Rechazar','chno',ch.id,'ghost')}${btn('Aceptar','chok',ch.id)}</div>`);}
  $('#nets').textContent=x.friends.filter(f=>!f.ok&&!f.mine).length+x.trades.filter(t=>!t.mine).length||'';
  if(cur==='portal'&&!document.activeElement?.matches?.('#view input,#view select'))render();
 }catch(e){if(e.st===401){me=null;st.hooks.admin=false;state='out';if(cur==='portal')render();}else if(state==='load'){state='off';if(cur==='portal')render();}}
}
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
const seen=new Set();
export async function start(){
 if(!C){state='out';return;}
 try{const x=await api('inbox');await enter({me:x.me});}catch(e){state=e.st===401?'out':'off';}
 if(cur==='portal')render();
}
setInterval(poll,15000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(C?.dirty)push().catch(()=>{});}else if(me)poll();else if(C&&state==='off')start();});
addEventListener('online',()=>{if(C&&!me)start();});

/* ---------- pantalla ---------- */
let awake=false;
V.portal=a=>{
 if(a)tab=a;
 const h=`<div class="head"><div><h1>Portal</h1><p>Cuentas, duelos en línea, amigos e intercambios.</p></div></div>`;
 if(state==='load')return h+'<p class="mut c">Conectando…</p>';
 if(state==='off')return h+`<div class="panel c"><p>Sin conexión. Todo lo demás del juego sigue funcionando.</p>${btn('Reintentar','retry')}</div>`;
 if(!me)return h+`<div class="panel auth"><h2>Entra con UMBRAL</h2><p class="mut">Usa la misma cuenta que en los demás juegos de 1001 Studios. Tu progreso actual se sube a ella.</p>
  <form id="auth"><label>Correo<input name="email" type="email" autocomplete="username" autocapitalize="off" maxlength="254" required></label>
  <label>Contraseña<input name="pass" type="password" maxlength="128" autocomplete="current-password" required></label>
  <button class="btn wide">Entrar</button><p class="mut c" id="authm" aria-live="polite"></p></form>
  <a class="lnk" href="https://umbral.1001studios.site" target="_blank" rel="noopener">Crear cuenta o recuperar contraseña</a></div>`;
 const t=tier(me.rating),f=box?.friends||[],ok=f.filter(x=>x.ok),tr=box?.trades||[];
 return `<div class="panel me">${ava(S.avatar,'lg')}<div><b>${esc(me.name)}</b><small>${esc(S.title||'')}</small><small class="t3">${t.n} · ${me.rating} puntos</small></div><button class="ic" data-a="acct" aria-label="Cuenta">⚙</button></div>${me.admin?btn('Taller de cartas','labopen','','ghost wide'):''}
 <div class="seg">${[['rank','Duelos'],['friends','Amigos'],['trade','Cambios'],['top','Ranking']].map(([k,n])=>{const c=k==='friends'?f.filter(x=>!x.ok&&!x.mine).length:k==='trade'?tr.filter(x=>!x.mine).length:0;return `<button class="${tab===k?'on':''}" data-a="ptab" data-v="${k}">${n}${c?`<i class="dot">${c}</i>`:''}</button>`;}).join('')}</div>`+({
 rank:()=>`<div class="panel c rk t-${t.i}"><div class="shield">${'✦'.repeat(Math.max(1,t.i))}</div><h2>${t.n}</h2><p>${me.rating} puntos${t.next?` · faltan ${t.next-me.rating} para ${tier(t.next).n}`:''}</p><p class="mut">${me.wins} victorias · ${me.losses} derrotas</p>${btn('Buscar rival','queue','','wide')}<p class="mut">Si en 15 segundos no aparece nadie, podrás jugar contra un campeón controlado por el servidor (da y quita la mitad de puntos).</p></div><div class="tiers">${TIERS.map(([n,p],i)=>`<span class="${i===t.i?'on':''}">${n}<small>${p}</small></span>`).join('')}</div>`,
 friends:()=>`<form id="addf" class="filt"><input name="n" placeholder="Nombre del jugador" maxlength="24" autocapitalize="off" autocomplete="off"><button>Añadir</button></form><div class="rows">${f.map(x=>`<div class="hs">${ava(x.avatar)}<span><b>${esc(x.name)} ${x.online&&x.ok?'<i class="onl" title="En línea"></i>':''}</b><small>${x.ok?`${tier(x.rating).n} · ${x.wins}V ${x.losses}D${x.title?' · '+esc(x.title):''}`:x.mine?'Solicitud enviada':'Quiere ser tu amigo'}</small></span>${x.ok?btn('Retar','chal',x.name,'sm'):x.mine?'':btn('Aceptar','fok',x.name,'sm')}<button class="ic" data-a="frm" data-v="${esc(x.name)}" aria-label="Eliminar">✕</button></div>`).join('')||'<p class="mut c">Añade a un amigo por su nombre de jugador para retarlo e intercambiar cartas.</p>'}</div>`,
 trade:()=>`${btn('Nueva oferta','tnew','','wide',!ok.length)}${ok.length?'':'<p class="mut c">Necesitas al menos un amigo para intercambiar.</p>'}<div class="rows">${tr.map(x=>`<div class="td"><p>${x.mine?`Ofreces a <b>${esc(x.name)}</b>`:`<b>${esc(x.name)}</b> te ofrece`}</p><div class="tc"><div data-card="${x.give}">${card(x.give,{mini:1,v:''})}</div><i>⇄</i><div data-card="${x.want}">${card(x.want,{mini:1,v:''})}</div></div><small class="mut">${x.mine?'Pides':'Pide'} ${CARD[x.want].name}${x.mine?'':` · tienes ${owned(x.want)}`}</small><div class="row">${x.mine?btn('Cancelar','tno',x.id,'sm ghost'):btn('Rechazar','tno',x.id,'sm ghost')+btn('Aceptar','tok',x.id,'sm',!owned(x.want))}</div></div>`).join('')}</div>`,
 top:()=>top?`<div class="rows">${top.map((x,i)=>`<div class="hs ${x.name===me.name?'w':''}"><b class="pos">${i+1}</b>${ava(x.avatar)}<span><b>${esc(x.name)}</b><small>${esc(x.title||tier(x.rating).n)} · ${x.wins}V ${x.losses}D</small></span><em>${x.rating}</em></div>`).join('')||'<p class="mut c">Aún no hay partidas clasificatorias. ¡Sé el primero!</p>'}</div>`:'<p class="mut c">Cargando…</p>'})[tab]();
};
V.portal.after=()=>{
 const f=$('#auth');if(f){
  if(!awake){awake=true;fetch('/api/umbral').catch(()=>{});}
  f.onsubmit=run(async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(f)),bt=$('button.btn',f);bt.disabled=true;bt.textContent='Entrando…';
   const w=setTimeout(()=>{const m=$('#authm');if(m)m.textContent='UMBRAL está despertando. Puede tardar hasta un minuto.';},4000);
   try{const r=await api('login',b);await enter(r);render();toast('Hola, '+r.me.name,'good');}finally{clearTimeout(w);bt.disabled=false;bt.textContent='Entrar';const m=$('#authm');if(m)m.textContent='';}});
 }
 const a=$('#addf');if(a)a.onsubmit=run(async e=>{e.preventDefault();const n=a.n.value.trim();if(!n)return;await api('friend',{act:'add',name:n});a.n.value='';a.n.blur();toast('Solicitud enviada','good');await poll();});
 if(me&&tab==='top')api('rank').then(r=>{const n=JSON.stringify(r.top);if(n!==JSON.stringify(top)){top=r.top;if(cur==='portal'&&tab==='top')render();}}).catch(()=>{});
};
ACT.ptab=v=>{tab=v;render();};ACT.retry=()=>{state='load';render();start();};
ACT.acct=()=>modal(`<h2>${esc(me.name)}</h2><p>Partida en la nube: ${C?.dirty?'cambios pendientes de subir':'al día'}.</p><p>Logros en UMBRAL: ${C?.ach?.length||0} de ${st.TITLES.length}${C?.pts?` · ${C.pts} puntos`:''}.</p><div class="row">${btn('Guardar ahora','sync')}${btn('Cerrar sesión','logout','','ghost')}${btn('Borrar mis datos','delacc','','ghost bad')}</div>`);
ACT.labopen=()=>{closeModal();ACT.go('taller');};
ACT.sync=run(async()=>{C.dirty=true;await push();closeModal();toast('Partida guardada en la nube','good');});
ACT.logout=run(async()=>{await push();await api('logout',{});me=box=null;st.hooks.admin=false;C=null;keep();state='out';closeModal();render();toast('Sesión cerrada. Tu partida sigue en este dispositivo.');});
ACT.delacc=()=>modal(`<h2>Borrar mis datos de ARCANIA</h2><p>Se borran tu partida en la nube, amigos y puntos. La partida de este dispositivo se conserva.</p><p>Tu cuenta de UMBRAL no se toca.</p><label>Escribe tu nombre de jugador para confirmar<input id="dp" autocapitalize="off" autocomplete="off"></label><div class="row">${btn('Eliminar para siempre','delok','','bad')}</div>`);
ACT.delok=run(async()=>{await api('delete',{name:$('#dp').value});me=box=null;st.hooks.admin=false;C=null;keep();state='out';closeModal();render();toast('Cuenta eliminada');});
ACT.fok=run(async n=>{await api('friend',{act:'add',name:n});await poll();});
ACT.frm=run(async n=>{if(await ask('¿Eliminar a '+esc(n)+'?','Dejará de aparecer en tu lista.','Eliminar')){await api('friend',{act:'remove',name:n});await poll();}});
ACT.chal=run(async n=>{if(bad())return;await push();await api('challenge',{act:'send',name:n});toast('Desafío enviado a '+n+'. Caduca en 5 minutos.','good');});
ACT.chok=run(async id=>{closeModal();if(bad())return;await push();const r=await api('challenge',{act:'accept',id});seen.add(id);join(r.match,'Amistoso');});
ACT.chno=run(async id=>{closeModal();await api('challenge',{act:'no',id});});
const bad=()=>{const e=deckError(deck().cards,S.collection);if(e){toast(e,'bad');ACT.go('mazos');}return !!e;};

/* ---------- intercambios ---------- */
let off={};
ACT.tnew=()=>{off={to:(box.friends.find(f=>f.ok)||{}).name,give:'',want:''};tform();};
const tform=()=>{const g=CARDS.filter(c=>owned(c.id)).sort((a,b)=>b.rar-a.rar||a.name.localeCompare(b.name)),r=off.give?CARD[off.give].rar:-1,o=(l,v,p)=>`<option value="">${p}</option>`+l.map(c=>`<option value="${c.id}" ${c.id===v?'selected':''}>${c.name} · ${RAR[c.rar]} ×${owned(c.id)}</option>`).join('');
 modal(`<h2>Nueva oferta</h2><label>Amigo<select id="to">${box.friends.filter(f=>f.ok).map(f=>`<option ${f.name===off.to?'selected':''}>${esc(f.name)}</option>`).join('')}</select></label><label>Entregas<select id="tg">${o(g,off.give,'Elige una carta')}</select></label><label>Pides (misma rareza)<select id="tw" ${r<0?'disabled':''}>${o(CARDS.filter(c=>c.rar===r&&c.id!==off.give).sort((a,b)=>a.name.localeCompare(b.name)),off.want,'Elige una carta')}</select></label>
 <p class="mut">La carta que entregas queda reservada hasta que tu amigo responda o canceles.</p><div class="row">${btn('Enviar oferta','tsend','','',!off.give||!off.want)}</div>`);
 $('#to').onchange=e=>{off.to=e.target.value;};$('#tg').onchange=e=>{off.give=e.target.value;off.want='';tform();};$('#tw').onchange=e=>{off.want=e.target.value;tform();};};
ACT.tsend=run(async()=>{const o=off;closeModal();await push();const r=await api('trade',{act:'offer',name:o.to,give:o.give,want:o.want});take(r.save);st.clamp();save();toast('Oferta enviada','good');await poll();});
ACT.tok=run(async id=>{await push();const t=box.trades.find(x=>x.id===+id),r=await api('trade',{act:'accept',id:+id});take(r.save);st.clamp();save();sfx('flip',2);gifts([CARD[t.give].name],'¡Intercambio hecho!');await poll();});
ACT.tno=run(async id=>{await api('trade',{act:'no',id:+id});await poll();});

/* ---------- cola y partida ---------- */
const sock=p=>new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/api/ws/${p}`);
ACT.queue=run(async()=>{
 if(bad())return;await push();const w=sock('lobby');let t0=Date.now(),ok=false;
 const m=modal(`<div class="c"><div class="spin"></div><h2>Buscando rival</h2><p id="qt">0 s</p><div class="row"><button class="btn ghost" data-a="close">Cancelar</button><button class="btn hidden" id="qb">Jugar contra un campeón</button></div></div>`,{lock:1,onclose:()=>{clearInterval(iv);w.close();}});
 const iv=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);$('#qt',m).textContent=s+' s';if(s>=15)$('#qb',m).classList.remove('hidden');},500);
 $('#qb',m).onclick=e=>{e.target.disabled=true;w.send('{"a":"bot"}');};
 w.onopen=()=>w.send('{"a":"queue"}');
 w.onmessage=e=>{const x=JSON.parse(e.data);if(x.err){closeModal();toast(x.err,'bad');}if(x.k==='match'){ok=true;closeModal();sfx('turn');join(x.id,'Clasificatoria');}};
 w.onclose=()=>{if(!ok&&m.isConnected){closeModal();toast('Se perdió la conexión.','bad');}};
});
function join(id,mode){
 let ctl=null,done=false,quit=false,w,tries=0;
 const proxy={send:s=>{if(w.readyState===1)w.send(s);else ctl?.err({v:null,err:'Reconectando…'});},close:()=>{quit=true;w?.close();}};
 const open=()=>{w=sock('match/'+id);
  w.onmessage=e=>{const x=JSON.parse(e.data);tries=0;
   if(x.k==='init'){if(ctl)ctl.resync(x);else ctl=playOnline(x,proxy,{mode,field:parseInt(id.slice(0,2),16)%5,p:x.p,onEnd:(win,q,res)=>{done=true;
      const r=res||{win,d:0},rank=mode==='Clasificatoria';setTimeout(poll,1500);
      return {html:rank&&res?`<p class="rat ${r.d>=0?'up':'dn'}">${r.d>=0?'+':''}${r.d} puntos</p><p>${tier(r.rating).n} · ${r.rating}</p>`:'',gifts:award(rank?(win?{c:220,x:60}:{c:60,x:20}):{x:win?15:5}),to:'portal',again:rank?'Buscar otra':'',go:()=>{ACT.go('portal:rank');ACT.queue();}};}});}
   else if(x.k==='ev')ctl?.push(x);else if(x.k==='err')ctl?.err(x);};
  w.onclose=e=>{if(quit||done)return;if(e.code===4004||e.code===4000||tries++>8){if(active())leave();toast(e.reason||'Se perdió la conexión con la partida.','bad');render();return;}
   toast('Reconectando…');setTimeout(()=>{if(!quit&&!done)open();},Math.min(6000,700*2**tries));};
 };
 open();
}
