/* Taller: edita las cartas para todos los jugadores. Solo lo ve la cuenta administradora. */
import {CARDS,CARD,ELEMENTS,RAR,KW,TYPES,FXK,TRK,TGK,TRON,FACES,cleanCard,applyEdits,original} from './data.js';
import {$,esc,ACT,card,btn,toast,ask,ic,wasHeld} from './ui.js';
import * as st from './state.js';
import {V,render} from './views.js';
import {active} from './battle.js';
import {sfx} from './fx.js';
const K='arcania_ediciones';let map={},ed=null,id='',q='';
const use=m=>{map=m||{};applyEdits(map);};
export function loadEdits(){
 try{use(JSON.parse(localStorage.getItem(K)));}catch{}
 fetch('/api/cards').then(r=>r.ok?r.json():null).then(function set(x){if(!x)return;const s=JSON.stringify(x.cards);if(s===JSON.stringify(map))return;if(active()||$('#open'))return void setTimeout(set,4000,x);localStorage.setItem(K,s);use(x.cards);st.clamp();if(!ed&&!$('.modal'))render();}).catch(()=>{});
}
async function send(data){
 const r=await fetch('/api/card',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id,data})}).catch(()=>null),x=await r?.json().catch(()=>null);
 if(!r?.ok)throw new Error(x?.err||'Sin conexión: el cambio no se guardó.');
 localStorage.setItem(K,JSON.stringify(x.cards));use(x.cards);
}
V.taller=a=>{
 if(!st.hooks.admin)return '<p class="mut c">El Taller solo está disponible para quien administra el juego.</p>';
 if(!a){ed=null;const l=CARDS.filter(c=>!q||c.name.toLowerCase().includes(q.toLowerCase()));
  return `<div class="head"><button class="ic" data-a="go" data-v="album" aria-label="Volver">‹</button><div><h1>Taller</h1><p>Toca una carta para cambiarla. Los cambios valen para todos los jugadores.</p></div></div><input id="lq" type="search" placeholder="Buscar carta por nombre" value="${esc(q)}"><div class="grid" style="margin-top:12px">${l.map(c=>`<div data-card="${c.id}" data-a="labgo" data-v="${c.id}">${card(c.id,{mini:1,v:'',lock:c.off,tag:c.off?'Retirada':map[c.id]?'Editada':''})}</div>`).join('')}</div>`;}
 if(!CARD[a])return '<p>Esa carta no existe.</p>';
 if(id!==a||!ed){id=a;ed=JSON.parse(JSON.stringify(CARD[a]));}
 const step=(p,n,max,min=0)=>`<div class="stp"><i>${n}</i><button class="ic" data-a="labn" data-v="${p},-1,${min},${max}" aria-label="Menos">−</button><b>${get(p)||0}</b><button class="ic" data-a="labn" data-v="${p},1,${min},${max}" aria-label="Más">+</button></div>`;
 const seg=(p,o)=>`<div class="tgs">${o.map(([v,n])=>`<button class="${String(get(p)??(p==='face'?'marco':''))===String(v)?'on':''}" data-a="labs" data-v="${p},${v}">${n}</button>`).join('')}</div>`;
 const kws=p=>`<div class="tgs">${Object.keys(KW).map(w=>`<button class="${(get(p)||[]).includes(w)?'on':''}" data-a="labk" data-v="${p},${w}">${ic(w)} ${KW[w].n}</button>`).join('')}</div>`;
 const group=(p,M)=>Object.entries(M).map(([k,[n,m]])=>m===1?`<div class="stp"><i style="grid-column:1/3">${n}</i><button class="ic" style="grid-column:3/5;width:100%" data-a="labn" data-v="${p}.${k},${get(p+'.'+k)?-1:1},0,1">${get(p+'.'+k)?'Sí':'No'}</button></div>`:step(`${p}.${k}`,n,m)).join('');
 const sts=p=>['ATQ','DEF','PV'].map((n,i)=>step(`${p}.${i}`,'+'+n,6)).join(''),cr=ed.type==='Criatura';
 return `<div class="head"><button class="ic" data-a="labx" aria-label="Volver">‹</button><div><h1>Editar carta</h1><p>${map[id]?'Editada en el Taller':'Valores originales'}</p></div></div>
 <div class="lab"><div id="lp">${card(id,{big:1,v:'',data:ed})}</div><div>
 <div class="panel"><label>Nombre<input id="ln" maxlength="28" value="${esc(ed.name)}"></label>
 ${step('cost','Coste de energía',9)}${cr?step('atk','Ataque (ATQ)',15)+step('def','Defensa (DEF)',10)+step('hp','Vida (PV)',20,1):''}</div>
 <h3>Tipo y rareza</h3><div class="panel">${seg('type',TYPES.map(t=>[t,t]))}${seg('rar',RAR.map((r,i)=>[i,r]))}${seg('el',Object.keys(ELEMENTS).map(e=>[e,e]))}</div>
 ${cr?`<h3>Habilidades</h3><div class="panel">${kws('kw')}</div>`:''}
 ${ed.type==='Equipo'?`<h3>Mejora que da</h3><div class="panel">${sts('eq.st')}${kws('eq.kw')}</div>`:''}
 ${ed.type==='Trampa'?`<h3>Cuándo salta</h3><div class="panel">${seg('trap.on',Object.entries(TRON))}</div><h3>Qué hace</h3><div class="panel">${group('trap',TRK)}</div>`:''}
 ${ed.type==='Hechizo'?`<h3>A la criatura que elijas</h3><div class="panel">${group('t',TGK)}</div>`:''}
 ${cr||ed.type==='Hechizo'?`<h3>${cr?'Efecto al invocarla':'Efecto general'}</h3><div class="panel">${group('fx',FXK)}<p class="mut" style="margin-top:10px">Mejora a todas tus criaturas</p>${sts('fx.up')}</div>`:''}
 <h3>Aspecto y texto</h3><div class="panel">${seg('face',Object.entries(FACES))}<label>Frase (se ve si la carta no tiene efecto)<input id="ld" maxlength="120" value="${esc(ed.desc||'')}"></label></div>
 <h3>Disponibilidad</h3><div class="panel">${seg('off',[['',"En el juego"],[1,'Retirada']])}<p class="mut" style="margin-top:8px">Retirada: no sale en sobres ni en mazos rivales. Quien ya la tenga la conserva.</p></div>
 </div></div><div class="savebar">${map[id]?btn('Restaurar','labr','','ghost'):''}${btn('Guardar para todos','labok')}</div>`;
};
V.taller.after=a=>{
 if(!a){const i=$('#lq');if(i)i.onchange=()=>{q=i.value.trim();render();};return;}
 for(const [s,k] of [['#ln','name'],['#ld','desc']]){const i=$(s);if(i)i.oninput=()=>{ed[k]=i.value.replace(/[<>&"`]/g,'');prev();};}
};
const prev=()=>{const c=cleanCard(ed);$('#lp').innerHTML=card(id,{big:1,v:'',data:{...c,id}});};
const get=p=>p.split('.').reduce((o,k)=>o?.[k],ed);
const put=(p,v)=>{const k=p.split('.'),l=k.pop();let o=ed;k.forEach((x,i)=>{o=o[x]??=((k[i+1]??l)==='0'||/^\d$/.test(k[i+1]??l)?[0,0,0]:{});});o[l]=v;};
const again=()=>{const y=$('#view').scrollTop;render();prev();$('#view').scrollTop=y;sfx('tap');};
ACT.labgo=v=>{if(wasHeld())return;ed=null;$('.modal')&&ACT.close();ACT.go('taller:'+v);};
ACT.labn=v=>{const [p,d,a,b]=v.split(',');put(p,Math.min(+b,Math.max(+a,(get(p)||0)+ +d)));again();};
ACT.labs=v=>{const i=v.indexOf(','),p=v.slice(0,i),x=v.slice(i+1);put(p,p==='rar'?+x:p==='off'?+x||0:x);if(p==='type')ed={...cleanCard({...ed,fx:ed.fx||{},trap:ed.trap||{on:'attack',dmg:3},eq:ed.eq||{st:[1,1,1]},hp:ed.hp||3}),id};again();};
ACT.labk=v=>{const [p,w]=v.split(','),l=get(p)||[];put(p,l.includes(w)?l.filter(x=>x!==w):[...l,w]);again();};
const dirty=()=>JSON.stringify(cleanCard(ed))!==JSON.stringify(cleanCard(CARD[id]));
ACT.labx=async()=>{if(dirty()&&!await ask('¿Salir sin guardar?','Perderás los cambios de esta carta.','Salir','Seguir editando'))return;ACT.go('taller');};
ACT.labok=async()=>{try{await send(cleanCard(ed));ed=null;toast('Carta guardada para todos','good');sfx('flip',2);ACT.go('taller');}catch(e){toast(e.message,'bad');}};
ACT.labr=async()=>{if(!await ask('¿Restaurar la carta?',`«${original(id).name}» volverá a sus valores originales.`,'Restaurar'))return;try{await send(null);ed=null;toast('Carta restaurada','good');ACT.go('taller:'+id);}catch(e){toast(e.message,'bad');}};
