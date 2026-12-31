import {CARD,HERO,ELEMENTS,RAR,KW,SYN,rules} from './data.js';
import {S,VAR,owned} from './state.js';
import {sfx,color} from './fx.js';
export const $=(s,r=document)=>r.querySelector(s);
export const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export const ACT={}; // acciones: data-a="nombre" data-v="valor"
export const elIcon=el=>`<svg class="eli" style="--h:${ELEMENTS[el].hue}" viewBox="0 0 24 24" aria-hidden="true">${ELEMENTS[el].icon}</svg>`;
export const coin='<i class="coin"></i>',gem='<i class="gem">◆</i>';
export const artUrl=i=>HERO[i]?`art/h/${i}.webp`:`art/c/${i}.webp`;
export const ava=(i,c='')=>`<span class="ava ${HERO[i]?'hero':''} ${c}" style="background-image:url(${thumb(CARD[i]||HERO[i]?i:'ignar')})"></span>`;
export const btn=(t,a,v='',c='',dis='')=>`<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}" ${dis?'disabled':''}>${t}</button>`;

/* Iconos propios: los símbolos de texto se ven distintos (o no salen) según el teléfono. */
const IC={provocacion:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',escudo:'<path d="M12 3l7 4v10l-7 4-7-4V7z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3.5"/>',robo:'<path d="M12 21C5 16 3 12.5 3 9a4.5 4.5 0 0 1 9-1.500A4.5 4.5 0 0 1 21 9c0 3.5-2 7-9 12z"/>',veneno:'<path d="M12 2a8 8 0 0 0-8 8c0 3 1.5 5 3.5 6.300V20h9v-3.700C18.5 15 20 13 20 10a8 8 0 0 0-8-8zM9 13a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/>',congela:'<path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10M9 3.500l3 3 3-3M9 20.500l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',prisa:'<path d="M3 4l8 8-8 8zM12 4l9 8-9 8z"/>',
 candado:'<path d="M6 10V7a6 6 0 0 1 12 0v3h1.500v12h-15V10zm3 0h6V7a3 3 0 0 0-6 0z"/>',mano:'<path d="M4 6l7-3 6 15-7 3zM14 4l6 1-2 11"/>',mazo:'<path d="M5 3h11v15H5zM8 20h11V7"  fill="none" stroke="currentColor" stroke-width="2"/>',estrella:'<path d="M12 2l3 6.7 7.2.8-5.4 4.9 1.5 7.100L12 18l-6.3 3.5 1.5-7.100L1.8 9.5 9 8.700z"/>',ajustes:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4.500v5M8 14.500v5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'};
export const ic=(k,c='')=>`<svg class="ic1 ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
export const lock=ic('candado');
export const thumb=i=>HERO[i]?artUrl(i):`art/t/${i}.webp`;
export function card(id,o={}){
 const k=o.data||CARD[id],v=o.v??S.skin[id]??'',txt=rules(k),st=k.type==='Criatura',f=k.face||'marco';
 return `<div class="card r${k.rar} f-${f} ${v?'v-'+v:''} ${o.lock?'lock':''} ${o.big?'big':''} ${o.mini?'mini':''}" style="--h:${ELEMENTS[k.el].hue}">
 <img class="cart" src="${o.big?artUrl(id):thumb(id)}" alt="${o.mini?'':k.name}" ${o.big?'':'loading="lazy" decoding="async"'} draggable="false">
 ${f==='limpia'&&!o.mini?'':`<div class="cpl"><h4 class="${k.name.length>17?'lg':''}">${k.name}</h4></div>${o.mini?'':`<div class="ctx"><small>${st?k.el:k.type} · ${RAR[k.rar]}</small><p class="${txt?txt.length>95?'xs':'':'fl'}">${txt||k.desc}</p></div>`}`}
 ${f==='limpia'&&o.big?'':`<b class="ccost">${o.cost??k.cost}</b><i class="cel">${elIcon(k.el)}</i>${st?`<div class="cst"><b class="a">${k.atk}</b><b class="d">${k.def}</b><b class="h">${k.hp}</b></div>`:`<div class="cst nt">${k.type}</div>`}`}
 ${v?'<div class="holo"></div>':''}${o.n!=null?`<span class="cn">×${o.n}</span>`:''}${o.tag?`<span class="ctag">${o.tag}</span>`:''}</div>`;
}
export function toast(t,c=''){const d=document.createElement('div');d.className='toast '+c;d.textContent=t;$('#toasts').append(d);while($('#toasts').children.length>3)$('#toasts').firstChild.remove();setTimeout(()=>d.remove(),3200);}
export function modal(html,o={}){
 closeModal();const m=document.createElement('div');m.className='modal '+(o.c||'');m.innerHTML=`<div class="box" role="dialog" aria-modal="true">${o.lock?'':'<button class="x" data-a="close" aria-label="Cerrar">✕</button>'}${html}</div>`;
 if(!o.lock)m.addEventListener('click',e=>{if(e.target===m)closeModal();});
 m._onclose=o.onclose;document.body.append(m);return m;
}
export function closeModal(){const m=$('.modal');if(m){m.remove();m._onclose?.();}}
export const ask=(t,d,yes='Aceptar',no='Cancelar')=>new Promise(r=>{
 const m=modal(`<h2>${t}</h2><p>${d}</p><div class="row"><button class="btn ghost" id="mno">${no}</button><button class="btn" id="myes">${yes}</button></div>`,{onclose:()=>r(false)});
 const f=v=>{m._onclose=null;closeModal();r(v);};$('#mno').onclick=()=>f(false);$('#myes').onclick=()=>f(true);
});
ACT.close=()=>closeModal();
/* Inclinación y brillo holográfico: dedo, ratón o giroscopio del móvil. */
export function tilt(el){
 const set=(x,y)=>{el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');el.style.setProperty('--rx',(.5-y)*22+'deg');el.style.setProperty('--ry',(x-.5)*26+'deg');};
 const mv=e=>{const r=el.getBoundingClientRect();set(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height)));};
 el.addEventListener('pointermove',mv);el.addEventListener('pointerleave',()=>set(.5,.5));
 let b0=null;const gy=e=>{if(!el.isConnected)return removeEventListener('deviceorientation',gy);if(e.gamma==null)return;b0??=e.beta;set(Math.min(1,Math.max(0,.5+e.gamma/50)),Math.min(1,Math.max(0,.5+(e.beta-b0)/50)));};
 addEventListener('deviceorientation',gy);
}
export function gyro(){try{const D=window.DeviceOrientationEvent;if(D?.requestPermission)D.requestPermission().catch(()=>{});}catch{}}
/* Pulsación larga = ver carta en grande, en cualquier pantalla. */
let lp,held=false;
export const wasHeld=()=>{const h=held;held=false;return h;};
document.addEventListener('pointerdown',e=>{held=false;const t=e.target.closest('[data-card]');if(!t||!t.dataset.card)return;const x=e.clientX,y=e.clientY;
 const stop=()=>{clearTimeout(lp);['pointerup','pointercancel'].forEach(k=>removeEventListener(k,stop));removeEventListener('pointermove',far);},far=v=>{if(Math.hypot(v.clientX-x,v.clientY-y)>12)stop();};
 lp=setTimeout(()=>{held=true;stop();peek(t.dataset.card);navigator.vibrate?.(12);},420);['pointerup','pointercancel'].forEach(k=>addEventListener(k,stop));addEventListener('pointermove',far);});
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-card],img'))e.preventDefault();});
export function kwHelp(id){const k=CARD[id],w=[...new Set([...(k.kw||[]),...(k.eq?.kw||[])])];
 return w.map(x=>`<p><b>${ic(x)} ${KW[x].n}</b> ${KW[x].d}</p>`).join('')+(k.type==='Criatura'?`<p><b>${elIcon(k.el)} Resonancia</b> Si ya tienes otra criatura de ${k.el}: ${SYN[k.el]}. Con dos o más, el doble.</p>`:'')+(k.type==='Trampa'?'<p><b>Trampa</b> Se coloca oculta y salta sola en el turno rival.</p>':'');}
export function peek(id){const o=$('.peek');o?.remove();const d=document.createElement('div');d.className='peek';d.innerHTML=`<div>${card(id,{big:1})}<div class="kwh">${kwHelp(id)}</div></div>`;d.onclick=()=>d.remove();document.body.append(d);tilt($('.card',d));}
export function gifts(list,title='¡Recompensa!'){sfx('coin');modal(`<h2>${title}</h2><div class="gifts">${list.map(x=>`<div>${esc(x)}</div>`).join('')}</div><div class="row">${btn('Genial','close')}</div>`);}
export {color};
