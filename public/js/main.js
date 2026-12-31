import * as st from './state.js';
import {S} from './state.js';
import {$,ACT,toast,coin,gem,wasHeld} from './ui.js';
import {initFx,unlock} from './fx.js';
import {render} from './views.js';
import {start} from './online.js';
import {loadEdits} from './taller.js';

loadEdits();st.load();st.clamp();initFx();
st.hooks.header=()=>{$('#hc').textContent=S.coins.toLocaleString('es');$('#he').textContent=S.essence.toLocaleString('es');$('#hl').textContent=st.level();$('#hx').style.setProperty('--p',S.xp%100);};
st.hooks.header();render();start();
document.addEventListener('click',e=>{
 unlock();const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
 if(b.tagName!=='BUTTON'&&e.target.closest('button')&&e.target.closest('button')!==b)return;
 const f=ACT[b.dataset.a];if(f){e.preventDefault();f(b.dataset.v??'');}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('.peek')?.remove()??0;if($('.modal .x'))ACT.close();}});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.style.opacity=0;},true);
/* PWA */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.deferredInstall=e;});
ACT.install=async()=>{const d=window.deferredInstall;if(!d)return;d.prompt();await d.userChoice;window.deferredInstall=null;render();};
if('serviceWorker' in navigator){
 const had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.register('sw.js',{type:'module',updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(r=>setTimeout(()=>r.active.postMessage('art'),4000)).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!document.body.classList.contains('fight')&&!$('#open')&&!$('.modal'))location.reload();});
}
