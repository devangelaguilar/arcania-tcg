/* UMBRAL de mentira para las pruebas: acepta cualquier correo con la contraseña «clave-larga». */
import http from 'node:http';
export const U={tok:new Map(),flags:new Map(),un:new Map(),names:new Map(),noFlags:false};
export const ACH=['aprendiz','duelista','senor-de-dragones'];
export const listen=(port=8797)=>new Promise(ok=>{const s=http.createServer(async(q,r)=>{
 let t='';for await(const c of q)t+=c;const b=t?JSON.parse(t):{},p=q.url.replace('/api/v1',''),end=(c,o)=>{r.writeHead(c,{'content-type':'application/json'});r.end(JSON.stringify(o));};
 if(p==='/health')return end(200,{status:'ok'});
 if(q.headers['x-game-key']!=='ugk_prueba')return end(401,{message:'Clave de juego inválida'});
 if(p==='/external/auth/token'){if(b.password!=='clave-larga')return end(401,{message:'Credenciales inválidas'});const k='pt'+Math.random();for(const [a,m] of U.tok)if(m===b.email)U.tok.delete(a);U.tok.set(k,b.email);return end(200,{playerToken:k,expiresAt:new Date(Date.now()+2592e6).toISOString(),username:U.names.get(b.email)||b.email.split('@')[0]});}
 const m=U.tok.get(q.headers['x-player-token']);if(!m)return end(401,{message:'Token inválido'});
 const f=U.flags.get(m)||{},un=U.un.get(m)||new Set();U.flags.set(m,f);U.un.set(m,un);
 if(p==='/external/state')return end(200,{achievements:ACH.map(slug=>({slug,title:slug,points:10,unlocked:un.has(slug)})),flags:f});
 if(p==='/external/flags'){if(U.noFlags)return end(400,{});f[b.key]=b.value;return end(200,b);}
 if(p==='/external/unlocks'){if(!ACH.includes(b.achievement))return end(400,{});un.add(b.achievement);return end(200,{unlocked:true});}
 end(404,{});}).listen(port,()=>ok(s));});
