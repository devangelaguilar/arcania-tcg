import {CARDS,CARD,HERO,HEROES,STARTER,ELEMENTS} from './data.js';
const KEY='arcania_tcg_v1';
export let S;
export const hooks={saved(){},header(){}};
const any=a=>a[Math.floor(Math.random()*a.length)];
export const ESS=[10,30,85,220],DUST=[2,5,12,30],PITY=30;

export const PACKS={
 bienvenida:{n:'Sobre de Bienvenida',w:[70,23,6,1],g:0,pos:33.5,c:'#f6b84a'},
 basico:{n:'Sobre del Pionero',price:100,w:[68,24,6,2],g:0,pos:.5,c:'#49d2ac'},
 premium:{n:'Sobre Dorado',price:350,w:[45,38,14,3],g:1,pos:33.5,c:'#fbbf24'},
 epico:{n:'Sobre del Abismo',price:750,w:[20,45,28,7],g:2,pos:66.5,c:'#c084fc'},
 legendario:{n:'Sobre Celestial',price:1400,w:[5,30,35,30],g:3,pos:99.5,c:'#5cc8ff'},
 elemental:{n:'Sobre Elemental',price:250,w:[55,31,11,3],g:1,c:'#fff'}
};
function fresh(){
 const col={};STARTER.forEach(i=>col[i]=(col[i]||0)+1);
 return {coins:500,essence:20,xp:0,collection:col,decks:[{n:'Mazo inicial',hero:'ignar',cards:STARTER.slice(),w:0,l:0}],cur:0,stats:{},freeClaimed:false,sound:true,music:true};
}
export function norm(d){
 const s=Object.assign(fresh(),d);
 if(d&&!d.decks){s.decks=[{n:'Mi mazo',hero:'ignar',cards:(d.deck||[]).filter(i=>CARD[i]),w:0,l:0}];} // partidas de la versión 1
 delete s.deck;
 s.stats=Object.assign({packs:0,wins:0,losses:0,leg:0},s.stats);
 for(const [k,v] of Object.entries({packs:{},var:{},skin:{},camp:{},pages:{},hist:[],draft:null,surv:null,best:0,pity:0,daily:{d:'',n:0},mis:{d:'',w:'',day:[],week:[]},ev:{},avatar:'ignar',title:''}))if(s[k]==null)s[k]=v;
 for(const k of Object.keys(s.collection))if(!CARD[k])delete s.collection[k];
 if(!s.decks[s.cur])s.cur=0;
 return s;
}
export function load(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY));}catch{}S=norm(d);missions();}
export function save(quiet){try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}if(!quiet)hooks.saved();hooks.header();}
export function replace(d){S=norm(d);missions();save(true);}

export const owned=i=>S.collection[i]||0;
/* Cartas que cuentan para el álbum: las activas y las retiradas que ya tengas. */
export const all=()=>CARDS.filter(c=>!c.off||owned(c.id));
export const unique=()=>CARDS.filter(c=>owned(c.id)).length;
export const level=()=>Math.floor(S.xp/100)+1;
export const deck=()=>S.decks[S.cur];
export const inDeck=(i,d=deck())=>d.cards.filter(x=>x===i).length;
export function clamp(){S.decks.forEach(d=>{const m={};d.cards=d.cards.filter(i=>CARD[i]&&(m[i]=(m[i]||0)+1)<=Math.min(3,owned(i))).slice(0,20);if(!heroOpen(d.hero))d.hero='ignar';});}
export function heroOpen(h){const r=HERO[h]?.region;return r==null?!!HERO[h]:!!S.camp[r*4+3];}
export function autoDeck(){
 const d=deck(),el=HERO[d.hero].el,sc=c=>c.atk*1.4+c.def*1.2+c.hp*.7+c.rar*2.5+(c.kw?.length||0)*1.5+(c.el===el?4:0)-c.cost*1.6+(c.type==='Criatura'?0:7);
 const pool=CARDS.filter(c=>owned(c.id)).sort((a,b)=>sc(b)-sc(a)),out=[],lim=[0,4,5,5,4,3,2,1,1,1],cv=Array(10).fill(0);let other=0;
 for(const pass of [0,1])for(const c of pool)while(out.length<20&&out.filter(i=>i===c.id).length<Math.min(3,owned(c.id))){
  if(!pass&&(cv[c.cost]>=lim[c.cost]||(c.type!=='Criatura'&&other>=6)))break;
  out.push(c.id);cv[c.cost]++;if(c.type!=='Criatura')other++;
 }
 d.cards=out;save();return out.length;
}
/* ---------- premios ---------- */
/* r = {c:monedas, e:esencia, x:xp, p:'sobre', n:cantidad, v:[carta,variante]} */
export function award(r){
 const out=[];
 if(r.c){S.coins+=r.c;out.push(`+${r.c} monedas`);}
 if(r.e){S.essence+=r.e;out.push(`+${r.e} esencia`);}
 if(r.p){S.packs[r.p]=(S.packs[r.p]||0)+(r.n||1);out.push(`${r.n>1?r.n+' × ':''}${PACKS[r.p].n}`);}
 if(r.v){const [i,v]=r.v;S.collection[i]=Math.min(99,owned(i)+1);(S.var[i]??={})[v]=(S.var[i][v]||0)+1;S.skin[i]=v;out.push(`${CARD[i].name} (${VAR[v]})`);}
 if(r.x){const a=level();S.xp+=r.x;out.push(`+${r.x} XP`);if(level()>a){S.coins+=100*(level()-a);out.push(`¡Nivel ${level()}! +${100*(level()-a)} monedas`);}}
 save();return out;
}
export const VAR={h:'Holográfica',g:'Dorada',a:'Alterna'};
export function rollPack(key,el){
 const P=PACKS[key],res=[];
 const roll=w=>{let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<4;i++){r-=w[i];if(r<=0)return i;}return 0;};
 const on=CARDS.filter(c=>!c.off),pick=r=>{for(const f of [c=>c.rar===r&&(!el||c.el===el),c=>c.rar===r,()=>true]){const l=on.filter(f);if(l.length)return any(l);}return CARDS[0];};
 for(let i=0;i<5;i++)res.push(pick(roll(P.w)));
 const up=r=>{if(Math.max(...res.map(c=>c.rar))<r){const lo=Math.min(...res.map(c=>c.rar));res[res.findIndex(c=>c.rar===lo)]=pick(r);}};
 up(P.g);if(S.pity+1>=PITY)up(3);
 S.pity=res.some(c=>c.rar===3)?0:S.pity+1;
 const out=res.map(c=>{
  const o={c:c.id,isNew:!owned(c.id),dust:0,v:''},q=Math.random();
  if(q<.02)o.v='g';else if(q<.09)o.v='h';
  if(o.v){(S.var[c.id]??={})[o.v]=(S.var[c.id][o.v]||0)+1;S.skin[c.id]??=o.v;}
  if(owned(c.id)>=4){o.dust=DUST[c.rar];S.essence+=o.dust;}else S.collection[c.id]=owned(c.id)+1;
  return o;
 });
 S.stats.packs++;track('pack',1);save();return out.sort((a,b)=>CARD[a.c].rar-CARD[b.c].rar);
}
/* ---------- calendario, misiones y eventos ---------- */
export const today=(t=new Date())=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
const dayNum=()=>{const t=new Date();return Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/864e5);};
export const weekNum=()=>Math.floor((dayNum()+3)/7); // cambia los lunes
export const weekLeft=()=>7-((dayNum()+3)%7);
const POOL=[['win','Gana 2 combates',2,120],['creature','Invoca 12 criaturas',12,80],['spell','Lanza 4 hechizos',4,80],['dmg','Inflige 50 de daño a héroes rivales',50,90],['pack','Abre 2 sobres',2,70],['pow','Usa tu poder de héroe 5 veces',5,80],['kill','Destruye 10 criaturas',10,90],['syn','Activa 5 resonancias',5,90],['battle','Juega 3 combates',3,80],['trick','Usa 3 equipos o trampas',3,90]];
const WEEK=[['win','Gana 12 combates',12,{c:400,p:'epico'}],['pack','Abre 10 sobres',10,{c:250,p:'premium'}],['dmg','Inflige 400 de daño a héroes',400,{c:350,e:80}],['kill','Destruye 60 criaturas',60,{c:350,e:80}],['star','Consigue 5 estrellas de campaña',5,{c:300,p:'premium'}],['battle','Juega 20 combates',20,{c:300,p:'premium'}]];
export function missions(){
 const d=today(),w=weekNum(),M=S.mis,seq=(n,len,seed)=>{const o=[];let x=seed;while(o.length<n){x=(x*1103515245+12345)%2147483648;const i=Math.floor(x/65536)%len;if(!o.includes(i))o.push(i);}return o;};
 if(M.d!==d){M.d=d;M.day=seq(3,POOL.length,dayNum()).map(i=>({i,n:0}));}
 if(M.w!==w){M.w=w;M.week=seq(3,WEEK.length,w+77).map(i=>({i,n:0}));}
 const f=(k,P)=>(m,ix)=>{const p=P[m.i];return {kind:k,ix,ev:p[0],t:p[1],goal:p[2],r:k==='day'?{c:p[3],x:15}:{...p[3],x:60},n:Math.min(m.n,p[2]),done:m.n>=p[2],got:!!m.got,m};};
 return {day:M.day.map(f('day',POOL)),week:M.week.map(f('week',WEEK))};
}
export function track(ev,n){const m=missions();[...m.day,...m.week].forEach(x=>{if(x.ev===ev&&!x.got)x.m.n+=n;});}
export const DAILY=[{c:100},{e:30},{c:200},{p:'basico',n:2},{c:300,e:40},{p:'premium'},{p:'epico',c:300}];
export function daily(){const t=dayNum(),l=S.daily.d;return {ready:l!==t,i:(l===t?S.daily.n-1:l===t-1?S.daily.n:0)%7,streak:l===t||l===t-1?S.daily.n:0};}
export function claimDaily(){const x=daily();if(!x.ready)return null;S.daily={d:dayNum(),n:x.streak+1};return award(DAILY[x.i]);}
export const todo=()=>{const m=missions();return [...m.day,...m.week].filter(x=>x.done&&!x.got).length+(daily().ready?1:0);};

export const EVENTS=[
 {n:'Frenesí',d:'Todas las criaturas tienen Prisa.',mod:{haste:1},el:'Electro',v:'raiju'},
 {n:'Muerte Súbita',d:'Los héroes empiezan con 15 PV.',mod:{hp:15},el:'Oscuridad',v:'parca'},
 {n:'Marea Arcana',d:'Hechizos, equipos y trampas cuestan 1 menos.',mod:{spell:1},el:'Arcano',v:'archimago'},
 {n:'Despertar Titánico',d:'Empezáis con 3 de energía extra.',mod:{en:3},el:'Tierra',v:'titan'},
 {n:'Gran Resonancia',d:'Las resonancias elementales valen el doble.',mod:{syn:2},el:'Naturaleza',v:'gaia'},
 {n:'Coliseo Eterno',d:'Los héroes tienen 45 PV.',mod:{hp:45},el:'Luz',v:'aurora'}
];
export function event(){const w=weekNum(),e=EVENTS[w%EVENTS.length];if(S.ev.w!==w)S.ev={w,n:0};return {...e,wins:S.ev.n,left:weekLeft()};}
export const EVR=[{c:150,x:40},{p:'premium',x:40},{c:200,e:60,x:40},{p:'epico',x:60},null]; // la 5.ª victoria da la carta alterna

export const TITLES=[
 ['Aprendiz','Empieza tu aventura',()=>true],['Duelista','Gana 5 combates',()=>S.stats.wins>=5],['Gladiador','Gana 25 combates',()=>S.stats.wins>=25],['Leyenda Viva','Gana 100 combates',()=>S.stats.wins>=100],
 ['Coleccionista','Consigue 60 cartas distintas',()=>unique()>=60],['Archivista','Completa el álbum',()=>unique()>=all().length],['Señor de Dragones','Consigue a Ignarion',()=>owned('ignarion')>0],
 ['Explorador','Completa la primera región',()=>!!S.camp[3]],['Salvador de Arcania','Completa la campaña',()=>!!S.camp[19]],['Superviviente','Supera 8 rondas de Supervivencia',()=>S.best>=8],
 ['Constante','Racha de 7 días',()=>S.stats.streak7||daily().streak>=7],['Forjador','Alcanza el nivel 20',()=>level()>=20]
];
/* ---------- campaña: 5 regiones × 4 enemigos ---------- */
const R=(n,el,els,f,txt,nodes)=>({n,el,els,f,txt,nodes});
export const REGIONS=[
 R('Bosque de Esmeralda','Naturaleza',['Naturaleza','Tierra'],0,'El corazón del bosque late más despacio. Algo se alimenta de sus raíces.',[
  ['Brote Rebelde','brote',18,'Un retoño te corta el paso. No habla, pero su intención está clara: demuestra que mereces entrar.'],
  ['Manada del Musgo','lobo',20,'Los lobos huelen la corrupción en el aire y no distinguen amigo de enemigo.'],
  ['Druida Exiliado','druida',22,'«Yo no envenené el bosque —susurra—. Fue quien camina bajo la montaña.»'],
  ['Hidra del Pantano','hidra',28,'Ella custodia la raíz enferma. Córtala, y Silvana te jurará lealtad.']]),
 R('Tierras de Ceniza','Fuego',['Fuego','Tierra'],1,'El camino arde. Los enanos cerraron sus puertas y encendieron la montaña.',[
  ['Zorro de Brasas','zorro-brasa',24,'Te roba el mapa y sale corriendo. Tendrás que ganárselo.'],
  ['Herrero Volcánico','herrero',26,'«Bromgar forjó una llave negra para un extraño. Desde entonces no duerme.»'],
  ['Cerbero Infernal','cerbero',28,'Tres cabezas vigilan la forja real. Ninguna está de buen humor.'],
  ['Ifrit Desatado','ifrit',33,'El fuego que esclavizó a los enanos. Apágalo y el rey bajo la montaña caminará contigo.']]),
 R('Mar Helado','Agua',['Agua','Luz'],2,'El mar se congeló en una noche. Bajo el hielo, el templo sigue cantando.',[
  ['Pirata de Coral','pirata',28,'Su barco lleva semanas atrapado. Cobra peaje para matar el tiempo.'],
  ['Sirena Hipnótica','sirena',30,'Canta una advertencia: «No fue el frío. Fue el silencio del Vacío».'],
  ['Elemental de Hielo','elemental-hielo',32,'Un guardián sin memoria golpea a todo lo que respira.'],
  ['Reina de las Mareas','reina-mareas',36,'Congeló su propio reino para frenar al Vacío. Convéncela de que hay otra forma.']]),
 R('Cumbres del Trueno','Electro',['Electro','Arcano'],3,'Sobre las nubes, los magos de la tormenta discuten si ayudarte o fulminarte.',[
  ['Gnomo Inventor','inventor',32,'«¡Un sujeto de pruebas voluntario!» No eras voluntario.'],
  ['Halcón del Rayo','halcon',33,'Mensajero de Voltia. El mensaje es un relámpago.'],
  ['Coloso Galvánico','coloso',36,'La última defensa de la cumbre, atornillada con tormentas.'],
  ['Keraunos','keraunos',40,'El Señor del Trueno exige una prueba antes de abrirte el puente al Vacío.']]),
 R('Ciudadela del Vacío','Oscuridad',['Oscuridad','Arcano'],4,'Un trono, una llave negra y el campeón que un día defendió Arcania.',[
  ['Condesa Vampira','vampiresa',35,'Te ofrece vino, un asiento y una salida honrosa. Las tres son trampas.'],
  ['Rey Liche','liche',38,'Colecciona héroes. Tiene una vitrina con tu nombre.'],
  ['La Parca','parca',40,'«Nada personal», dice. Y se nota que lo dice siempre.'],
  ['Señor del Vacío','vacio',48,'Fue el mejor de los vuestros. Derrótalo, y Arcania volverá a amanecer.']])
];
export const NODEPOS=[[9,79],[18,90],[31,91],[43,87],[57,83],[71,82],[84,75],[79,64],[70,53],[62,45],[42,46],[55,31],[19,33],[29,23],[41,19],[52,19],[63,23],[71,30],[79,24],[86,13]];
export const RIVALS=[
 {id:'vex',n:'Lady Vex',av:'hechicera',hero:'orvan',els:['Arcano','Agua'],hp:30,lv:0,w:[62,29,8,1],r:{c:160,x:40},t:'Novata',f:3,d:'Colecciona sombreros y derrotas ajenas. Ideal para calentar.'},
 {id:'golem',n:'Gran Gólem',av:'golem-primordial',hero:'bromgar',els:['Tierra','Fuego'],hp:32,lv:1,w:[35,40,20,5],r:{c:280,x:65},t:'Veterano',f:1,d:'Lento para reír, rapidísimo para aplastar.'},
 {id:'vacio',n:'Señor del Vacío',av:'vacio',hero:'morvath',els:['Oscuridad','Arcano'],hp:36,lv:2,w:[14,34,36,16],r:{c:460,x:100},t:'Leyenda',f:4,d:'El campeón caído de Arcania. No perdona un error.'}
];
export function addHist(h){S.hist.unshift({...h,d:Date.now()});S.hist.length=Math.min(S.hist.length,30);}
export {HEROES,ELEMENTS};
