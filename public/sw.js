/* ARCANIA — Service Worker. La interfaz se guarda al instalar; las ilustraciones, en segundo plano. */
import {CARDS,HEROES} from './js/data.js';
const CACHE='arcania-v3';
const SHELL=['./','css/style.css','manifest.webmanifest','icons/icon-192.png',...['data','engine','state','fx','ui','views','battle','online','main'].map(f=>`js/${f}.js`)];
const ART=['icons/icon-512.png','art/a8.webp','art/city.webp','art/map.webp',...[0,1,2,3,4].map(i=>`art/f${i}.webp`),...HEROES.map(h=>`art/h/${h.id}.webp`),...CARDS.map(c=>`art/c/${c.id}.webp`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x.startsWith('arcania')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
let filling;
async function fill(){const c=await caches.open(CACHE);for(let i=0;i<ART.length;i+=6)await Promise.all(ART.slice(i,i+6).map(async u=>{if(!await c.match(u))await c.add(u).catch(()=>{});}));}
self.addEventListener('message',e=>{if(e.data==='art')e.waitUntil(filling??=fill());});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.pathname.startsWith('/api/'))return;
 const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(u.origin!==location.origin&&!font)return;
 const put=x=>{if(x.ok){const k=x.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r.mode==='navigate'?'./':r,k)));}return x;};
 /* Código e interfaz: red primero, para no mezclar versiones. Imágenes y fuentes: caché primero. */
 if(font||/\/(art|icons)\//.test(u.pathname))e.respondWith(caches.match(r).then(c=>c||fetch(r).then(put)));
 else e.respondWith(fetch(r).then(put).catch(()=>caches.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}).then(c=>c||Response.error())));
});
