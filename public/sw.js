/* ARCANIA — Service Worker. La interfaz se abre siempre desde el teléfono (sin esperar a la red);
   cuando hay versión nueva se descarga completa y se cambia de golpe. */
import {V,SHELL,ART} from './js/version.js';
const UI='arcania-ui-'+V,PIC='arcania-art',root=new URL('./',location).href;
const rel=u=>u.startsWith(root)?u.slice(root.length).split(/[?#]/)[0]:null,key=f=>root+f+'?v='+ART[f];
self.addEventListener('install',e=>e.waitUntil(caches.open(UI).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('arcania')&&k!==UI&&k!==PIC)await caches.delete(k);
 const c=await caches.open(PIC),ok=new Set(Object.keys(ART).map(key));for(const r of await c.keys())if(r.url.startsWith(root)&&!ok.has(r.url))await c.delete(r);
 await self.clients.claim();})()));
const pic=async f=>{const c=await caches.open(PIC),k=key(f),x=await c.match(k);if(x)return x;const r=await fetch(f,{cache:'no-cache'});if(r.ok)await c.put(k,r.clone());return r;};
let filling;async function fill(){const l=Object.keys(ART);for(let i=0;i<l.length;i+=4)await Promise.all(l.slice(i,i+4).map(f=>pic(f).catch(()=>{})));}
self.addEventListener('message',e=>{if(e.data==='art')e.waitUntil(filling??=fill());});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.open(PIC).then(async c=>{const x=await c.match(r);if(x)return x;const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n;}));
 const f=rel(r.url);if(f==null||u.pathname.startsWith('/api/'))return;
 if(ART[f])e.respondWith(pic(f));
 else e.respondWith(caches.open(UI).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})).then(x=>x||fetch(r)));
});
