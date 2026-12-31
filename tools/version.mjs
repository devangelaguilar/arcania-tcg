/* Se ejecuta solo al desplegar: calcula huellas para que el móvil descargue únicamente lo que cambió. */
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const P=new URL('../public/',import.meta.url),h=b=>createHash('sha1').update(b).digest('hex').slice(0,8),ls=(d,x)=>readdirSync(new URL(d,P)).filter(f=>f.endsWith(x)).map(f=>d+f);
const SHELL=['index.html','manifest.webmanifest','icons/icon-192.png','sw.js',...ls('css/','.css'),...ls('js/','.js').filter(f=>!f.endsWith('version.js'))],ART={};
for(const f of [...ls('art/','.webp'),...ls('art/h/','.webp'),...ls('art/t/','.webp'),...ls('art/c/','.webp')])ART[f]=h(readFileSync(new URL(f,P)));
const V=h(SHELL.map(f=>f+h(readFileSync(new URL(f,P),'utf8').replace(/\r/g,''))).join());
writeFileSync(new URL('js/version.js',P),`export const V='${V}';\nexport const SHELL=${JSON.stringify(['./',...SHELL.filter(f=>!/index|sw\.js/.test(f))])};\nexport const ART=${JSON.stringify(ART)};\n`);
