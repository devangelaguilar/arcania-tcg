/* Da o quita el permiso del Taller a una cuenta.  Uso: npm run admin -- NombreDeJugador [--quitar] [--local] */
import {spawnSync} from 'node:child_process';
const a=process.argv.slice(2),n=a.find(x=>!x.startsWith('--'));
if(!n||!/^[A-Za-z0-9_-]{3,24}$/.test(n)){console.error('Escribe tu nombre de jugador: npm run admin -- TuNombre');process.exit(1);}
const sql=`UPDATE users SET admin=${a.includes('--quitar')?0:1} WHERE lc='${n.toLowerCase()}' RETURNING name,admin`;
const r=spawnSync(`npx wrangler d1 execute arcania-db ${a.includes('--local')?'--local':'--remote'} --json --command "${sql}"`,{shell:true,encoding:'utf8'});
if(r.status){console.error(r.stderr||r.stdout);process.exit(1);}
const u=JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results[0];
console.log(u?`${u.name}: ${u.admin?'ya puede usar el Taller. Vuelve a abrir el juego.':'ya no puede usar el Taller.'}`:`No existe ninguna cuenta llamada «${n}».`);process.exit(u?0:1);
