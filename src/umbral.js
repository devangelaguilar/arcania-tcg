/* Cuenta y logros de UMBRAL (API de juegos externos). La clave del juego es el secreto UMBRAL_GAME_KEY
   y la contraseña del jugador pasa de largo: ni se guarda ni se anota. */
const API='https://api.1001studios.site/api/v1',WAIT=75000; // su servidor se duerme: puede tardar ~40 s en despertar
export class Down extends Error{}
export async function umbral(env,path,{token,body}={}){
 let r,data;
 try{r=await fetch((env.UMBRAL_API||API)+'/external'+path,{method:body?'POST':'GET',signal:AbortSignal.timeout(WAIT),headers:{'x-game-key':env.UMBRAL_GAME_KEY,...(token&&{'x-player-token':token}),...(body&&{'content-type':'application/json'})},body:body&&JSON.stringify(body)});data=await r.json();}
 catch{throw new Down();}
 if(r.status>=500||(r.status===401&&/clave de juego/i.test(data?.message||'')))throw new Down(); // clave revocada: no es culpa del jugador
 return {status:r.status,data};
}
export const wake=env=>fetch((env.UMBRAL_API||API)+'/health',{signal:AbortSignal.timeout(WAIT)}).then(r=>r.text()).catch(()=>{});
/* El pase del jugador se cifra con su cookie, que en la base solo está como huella. */
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),enc=new TextEncoder();
const key=async s=>crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('arcania-pase:'+s)),'AES-GCM',false,['encrypt','decrypt']);
export async function seal(s,t){const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+'.'+b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(s),enc.encode(t)));}
export async function unseal(s,x){const [iv,d]=x.split('.').map(raw);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},await key(s),d));}
