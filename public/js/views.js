import {CARDS,CARD,HEROES,HERO,ELEMENTS,RAR,KW,SYN,rules,deckError} from './data.js';
import {aiDeck,shuffle} from './engine.js';
import * as st from './state.js';
import {S,PACKS,VAR,ESS,DUST,owned,save,award,deck,inDeck,level,REGIONS,NODEPOS,RIVALS,TITLES,DAILY,EVR,track} from './state.js';
import {$,esc,sleep,ACT,card,ava,btn,toast,modal,closeModal,ask,artUrl,elIcon,coin,gem,peek,wasHeld,tilt,gifts,kwHelp,gyro,ic,lock,thumb} from './ui.js';
import {sfx,burst,color,motes} from './fx.js';
import {playLocal} from './battle.js';

export const V={};export let cur='ciudad',arg='';
const NAV={taller:'album',ciudad:'ciudad',mapa:'arena',arena:'arena',draft:'arena',album:'album',mazos:'album',tienda:'tienda',portal:'portal',perfil:''};
export function render(){const v=$('#view');v.className='v-'+cur;v.innerHTML=V[cur](arg);V[cur].after?.(arg);document.querySelectorAll('nav [data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===NAV[cur]));$('#todo').textContent=st.todo()||'';}
ACT.go=v=>{[cur,arg='']=v.split(':');if(!V[cur])cur='ciudad';render();$('#view').scrollTop=0;sfx('tap');};
const head=(t,s='',back='')=>`<div class="head">${back?`<button class="ic" data-a="go" data-v="${back}" aria-label="Volver">‹</button>`:''}<div><h1>${t}</h1>${s?`<p>${s}</p>`:''}</div></div>`;
const prize=r=>[r.c?`${coin}${r.c}`:'',r.e?`${gem}${r.e}`:'',r.p?`<i class="pk" style="--p:${PACKS[r.p].pos}%"></i>${r.n>1?'×'+r.n:''}`:'',r.x?`${r.x} XP`:''].filter(Boolean).map(x=>`<span>${x}</span>`).join('');

/* ================= CIUDAD ================= */
const SPOTS=[['mapa','Castillo','Campaña',54,20],['album','Biblioteca','Colección y mazos',19,36],['arena','Coliseo','Combatir',80,38],['tienda','Mercado','Sobres',13,70],['misiones','Tablón','Misiones y premios',50,60],['portal','Portal','Jugar en línea',90,62]];
V.ciudad=()=>`<div class="pan" id="pan"><div class="scene city"><img src="art/city.webp" alt="Ciudad de Arcania">${motes('city',12)}
 ${SPOTS.map(([k,n,d,x,y])=>`<button class="spot" style="left:${x}%;top:${y}%" data-a="${k==='misiones'?'misiones':'go'}" data-v="${k}"><b>${n}</b><small>${d}</small>${k==='misiones'&&st.todo()?`<i class="dot">${st.todo()}</i>`:''}</button>`).join('')}</div></div>
 <div class="cityui">${S.freeClaimed?(()=>{const i=nextNode();return `<button class="cta" data-a="go" data-v="mapa">${ava(i<20?node(i).av:'aurora')}<span><small>${i<20?'Continúa la campaña':'Campaña completada'}</small><b>${i<20?node(i).n:'Repite para conseguir estrellas'}</b></span><i>›</i></button>`;})():`<button class="cta" data-a="free"><i class="pk big" style="--p:33.5%"></i><span><small>Regalo de bienvenida</small><b>Abre tu primer sobre gratis</b></span><i>›</i></button>`}</div>`;
const center=(id,x)=>{const p=$('#'+id);if(p)p.scrollLeft=p.scrollWidth*x/100-p.clientWidth/2;};
V.ciudad.after=()=>{const im=$('#pan img'),f=()=>center('pan',52);im.complete?f():im.onload=f;f();};
ACT.free=()=>{if(S.freeClaimed)return;S.freeClaimed=true;openPack('bienvenida');};
ACT.misiones=()=>{
 const d=st.daily(),m=st.missions(),row=x=>`<div class="mis ${x.got?'got':''}"><div><b>${x.t}</b><div class="bar"><i style="width:${x.n/x.goal*100}%"></i><span>${x.n}/${x.goal}</span></div></div>${x.got?'<em>✓</em>':x.done?btn('Cobrar','claim',x.kind+','+x.ix,'sm'):`<div class="pz">${prize(x.r)}</div>`}</div>`;
 modal(`<h2>Tablón de la plaza</h2><h3>Recompensa diaria ${d.streak?`<small>racha de ${d.streak} día${d.streak>1?'s':''}</small>`:''}</h3>
 <div class="days">${DAILY.map((r,i)=>`<div class="${i<d.i||(!d.ready&&i===d.i)?'got':i===d.i?'now':''}"><small>Día ${i+1}</small>${prize(r)}</div>`).join('')}</div>
 ${d.ready?btn('Reclamar el premio de hoy','daily','','wide'):'<p class="mut">Vuelve mañana para mantener la racha.</p>'}
 <h3>Misiones diarias</h3>${m.day.map(row).join('')}<h3>Misiones semanales <small>quedan ${st.weekLeft()} días</small></h3>${m.week.map(row).join('')}`);
};
ACT.daily=()=>{const r=st.claimDaily();if(!r)return;if(st.daily().streak>=7)S.stats.streak7=1;save();render();gifts(r,'Premio diario');};
ACT.claim=v=>{const [k,i]=v.split(','),x=st.missions()[k][i];if(!x.done||x.got)return;x.m.got=1;const r=award(x.r);toast(r.join(' · '),'good');sfx('coin');render();ACT.misiones();};

/* ================= TIENDA Y SOBRES ================= */
const packArt=(k,el)=>`<div class="pack ${k}" style="--p:${PACKS[k].pos}%;--c:${el?color(el):PACKS[k].c}">${el?`<img src="${artUrl((CARDS.find(c=>c.el===el&&c.rar===3&&!c.off)||CARDS.find(c=>c.el===el)||CARDS[0]).id)}" alt="">`:''}<b>ARCANIA</b></div>`;
const TXT=['5 cartas','5 cartas · 1 rara o mejor','5 cartas · 1 épica o mejor','5 cartas · 1 legendaria'];
let shopEl='Fuego';
V.tienda=()=>{const mine=Object.entries(S.packs).filter(x=>x[1]>0);
 return head('Mercado',`Legendaria asegurada en ${st.PITY-S.pity} sobre${st.PITY-S.pity===1?'':'s'} o antes.`)+
 (mine.length?`<h3>Tus sobres</h3><div class="own">${mine.map(([k,n])=>`<button data-a="openown" data-v="${k}">${packArt(k)}<b>Abrir</b><i class="dot">${n}</i></button>`).join('')}</div>`:'')+
 `<div class="shop">${['basico','premium','epico','legendario'].map(k=>`<div class="sp">${packArt(k)}<h4>${PACKS[k].n}</h4><small>${TXT[PACKS[k].g]}</small>${btn(coin+PACKS[k].price,'buy',k,'',S.coins<PACKS[k].price)}<button class="lnk" data-a="odds" data-v="${k}">Probabilidades</button></div>`).join('')}</div>
 <h3>Sobre Elemental</h3><div class="panel elp">${packArt('elemental',shopEl)}<div><div class="els">${Object.keys(ELEMENTS).map(e=>`<button class="${e===shopEl?'on':''}" data-a="shopel" data-v="${e}" aria-label="${e}">${elIcon(e)}</button>`).join('')}</div><h4>${shopEl}</h4><small>5 cartas de ${shopEl} · 1 rara o mejor</small>${btn(coin+PACKS.elemental.price,'buy','elemental','',S.coins<PACKS.elemental.price)}<button class="lnk" data-a="odds" data-v="elemental">Probabilidades</button></div></div>`;};
ACT.shopel=v=>{shopEl=v;const y=$('#view').scrollTop;render();$('#view').scrollTop=y;};
ACT.odds=k=>modal(`<h2>${PACKS[k].n}</h2><p>Por cada carta:</p><div class="gifts">${PACKS[k].w.map((w,i)=>`<div class="t${i}">${RAR[i]} · ${w} %</div>`).join('')}</div><p class="mut">Cada carta puede salir holográfica (7 %) o dorada (2 %). Tras ${st.PITY} sobres sin legendaria, el siguiente la incluye.</p>`);
ACT.buy=k=>{const p=PACKS[k].price;if(S.coins<p)return;S.coins-=p;openPack(k,k==='elemental'?shopEl:null);};
ACT.openown=k=>{if(!(S.packs[k]>0))return;S.packs[k]--;openPack(k);};

let PK=null;
function openPack(k,el){
 const list=st.rollPack(k,el),best=CARD[list[4].c].rar;gyro();closeModal();
 PK={list,i:-1,best};const o=document.createElement('section');o.id='open';o.className='b'+best;
 o.innerHTML=`<div class="rays"></div><div class="stage" id="stage"><button class="bigpack" data-a="tear" aria-label="Rasgar el sobre">${packArt(k,el)}${packArt(k,el)}</button><p>Toca o desliza para rasgar</p></div><button class="skip" data-a="skip">Saltar ›</button>`;
 document.body.append(o);const p=$('.bigpack',o);p.addEventListener('pointermove',e=>{if(e.buttons&&Math.abs(e.movementX)>6)ACT.tear();});sfx('summon');
}
ACT.tear=async()=>{const o=$('#open');if(!PK||PK.i>=0||PK.t)return;PK.t=1;
 /* La luz que se escapa del sobre anticipa la mejor rareza que contiene. */
 o.classList.add('charge');sfx('rise');navigator.vibrate?.([10,60,20,60,40]);await sleep([350,450,700,1000][PK.best]);if(!PK)return;
 o.classList.add('torn');sfx('tear');burst(['Agua','Agua','Arcano','Luz'][PK.best],innerWidth/2,innerHeight*.45,0,2);await sleep(300);if(PK)nextCard();};
function nextCard(){
 PK.i++;PK.flip=0;if(PK.i>4)return summary();const x=PK.list[PK.i],r=CARD[x.c].rar;$('#open').className='torn c'+r;
 $('#stage').innerHTML=`<button class="flip r${r}" data-a="flip"><div class="fi"><div class="back"><i>✦</i></div><div class="front">${card(x.c,{big:1,v:x.v})}</div></div></button><p>${PK.i+1} / 5 · toca para revelar</p>`;
}
ACT.flip=async()=>{if(!PK)return;if(PK.flip===2)return nextCard();if(PK.flip)return;PK.flip=1;const x=PK.list[PK.i],k=CARD[x.c],o=$('#open');
 if(k.rar>=2){o.classList.add('hold');sfx('rise');navigator.vibrate?.(60);await sleep(k.rar===3?900:400);if(!PK)return;o.classList.remove('hold');}
 o.classList.add('shown');$('.flip').classList.add('on');sfx('flip',k.rar);burst(k.el,innerWidth/2,innerHeight*.42,0,[.8,1,1.6,2.4][k.rar]);if(k.rar===3)navigator.vibrate?.([40,40,120]);
 $('#stage>p').innerHTML=[x.isNew?'<b class="new">¡Nueva!</b>':'',x.v?`<b class="t3">${VAR[x.v]}</b>`:'',x.dust?`Repetida: +${x.dust} esencia`:'','toca para seguir'].filter(Boolean).join(' · ');
 tilt($('.front .card'));await sleep(220);if(PK)PK.flip=2;};
ACT.skip=()=>{if(PK)summary();};
function summary(){PK.i=9;const o=$('#open');o.className='torn sum';const again=['basico','premium','epico','legendario'].filter(k=>S.packs[k]>0)[0];
 $('#stage').innerHTML=`<h2>Tu botín</h2><div class="five">${PK.list.map(x=>`<div data-card="${x.c}" data-a="peek" data-v="${x.c}">${card(x.c,{mini:1,v:x.v,tag:x.isNew?'Nueva':x.dust?'+'+x.dust+' ◆':''})}</div>`).join('')}</div><div class="row">${again?btn('Abrir otro','morepack',again,'ghost'):''}${btn('Recoger','packend')}</div>`;$('.skip',o).remove();sfx('coin');}
const endPack=()=>{PK=null;$('#open')?.remove();st.clamp();save();render();};
ACT.packend=endPack;ACT.morepack=k=>{endPack();ACT.openown(k);};
ACT.peek=v=>{if(!wasHeld())peek(v);};

/* ================= BIBLIOTECA ================= */
let F={el:'Fuego',q:'',rar:-1,own:false};
const seg=a=>`<div class="seg"><button class="${a==='album'?'on':''}" data-a="go" data-v="album">Álbum</button><button class="${a==='mazos'?'on':''}" data-a="go" data-v="mazos">Mazos</button></div>`;
const chips=(all)=>`<div class="chips">${all?`<button class="${F.el===''?'on':''}" data-a="fel" data-v="">Todas</button>`:''}${Object.keys(ELEMENTS).map(e=>{const l=st.all().filter(c=>c.el===e);return `<button class="${F.el===e?'on':''}" data-a="fel" data-v="${e}">${elIcon(e)}${all?'':`<small>${l.filter(c=>owned(c.id)).length}/${l.length}</small>`}</button>`;}).join('')}</div>`;
/* Pinta la lista por tandas (una por fotograma) para que la pantalla no se congele. */
const drip=(box,l,f,i=0)=>{if(!box?.isConnected)return;box.insertAdjacentHTML('beforeend',l.slice(i,i+3+i).map(f).join(''));if(i+3+i<l.length)requestAnimationFrame(()=>drip(box,l,f,i+3+i));};
V.album=()=>head('Biblioteca',`${st.unique()} de ${st.all().length} cartas · ${S.essence} de esencia`)+seg('album')+chips(1)+
 `<div class="filt"><input id="q" type="search" placeholder="Buscar carta por nombre" value="${esc(F.q)}"><select id="fr" aria-label="Rareza"><option value="-1">Rareza</option>${RAR.map((r,i)=>`<option value="${i}" ${F.rar===i?'selected':''}>${r}</option>`).join('')}</select><button class="${F.own?'on':''}" data-a="fown">Tengo</button><button data-a="recycle">Reciclar</button></div><div id="grid"></div>`;
V.album.after=()=>{const g=()=>{
  const l=st.all().filter(c=>(!F.el||c.el===F.el)&&(F.rar<0||c.rar===F.rar)&&(!F.own||owned(c.id))&&(!F.q||c.name.toLowerCase().includes(F.q.toLowerCase())));
  const full=F.el&&CARDS.filter(c=>c.el===F.el&&!c.off).every(c=>owned(c.id));
  $('#grid').innerHTML=(F.el?`<div class="page"><b>Página de ${F.el}</b>${S.pages[F.el]?'<em>✓ Completada</em>':full?btn('Cobrar premio','page',F.el,'sm'):'<small>Complétala: 1 Sobre Celestial</small>'}</div>`:'')+`<div class="grid" id="gc"></div>${l.length?'':'<p class="mut c">Ninguna carta coincide.</p>'}`;
  drip($('#gc'),l,c=>`<div data-card="${c.id}" data-a="detail" data-v="${c.id}">${card(c.id,{mini:1,n:owned(c.id)||null,lock:!owned(c.id)})}</div>`);};
 g();$('#q').oninput=e=>{F.q=e.target.value;g();};$('#fr').onchange=e=>{F.rar=+e.target.value;g();};};
ACT.fel=v=>{F.el=v;render();};ACT.fown=()=>{F.own=!F.own;render();};
ACT.page=e=>{if(S.pages[e])return;S.pages[e]=1;gifts(award({p:'legendario',e:100,x:100}),'¡Página completa!');render();};
ACT.recycle=async()=>{let n=0,t=0;CARDS.forEach(c=>{const x=Math.max(0,owned(c.id)-3);n+=x;t+=x*DUST[c.rar];});if(!n)return toast('No tienes copias sobrantes (más de 3).');
 if(!await ask('Reciclar sobrantes',`Convertirás ${n} copia${n>1?'s':''} en ${t} de esencia. Conservas 3 de cada carta.`,'Reciclar'))return;
 CARDS.forEach(c=>{if(owned(c.id)>3)S.collection[c.id]=3;});S.essence+=t;save();render();toast(`+${t} de esencia`,'good');sfx('coin');};
ACT.detail=id=>{if(wasHeld())return;const k=CARD[id],n=owned(id),vs=S.var[id]||{},d=deck(),i=inDeck(id);
 modal(`<div class="det">${card(id,{big:1,lock:!n})}<div><p class="fl">«${k.desc||'Su poder habla por ella.'}»</p><div class="kwh">${kwHelp(id)}</div>
 <p>Tienes <b>${n}</b> · en «${esc(d.n)}»: <b>${i}</b></p>
 ${n?`<div class="skins"><button class="${!S.skin[id]?'on':''}" data-a="skin" data-v="${id},">Normal</button>${Object.keys(VAR).map(v=>`<button ${vs[v]?'':'disabled'} class="${S.skin[id]===v?'on':''}" data-a="skin" data-v="${id},${v}">${VAR[v]}${vs[v]?'':' '+lock}</button>`).join('')}</div>`:''}
 <div class="row">${n?btn('Añadir al mazo','dadd',id,'',i>=Math.min(3,n)||d.cards.length>=20):''}${btn(`Crear · ${ESS[k.rar]} ◆`,'craft',id,'ghost',S.essence<ESS[k.rar])}${n>1?btn(`Reciclar 1 · +${DUST[k.rar]} ◆`,'rec1',id,'ghost'):''}${st.hooks.admin?btn('Editar en el Taller','labgo',id,'ghost'):''}</div></div></div>`,{c:'wide'});tilt($('.det .card'));};
ACT.skin=v=>{const [i,s]=v.split(',');if(s&&!S.var[i]?.[s])return;if(s)S.skin[i]=s;else delete S.skin[i];save();render();ACT.detail(i);};
ACT.dadd=i=>{const d=deck();if(d.cards.length<20&&inDeck(i)<Math.min(3,owned(i)))d.cards.push(i);save();render();ACT.detail(i);};
ACT.craft=i=>{const c=ESS[CARD[i].rar];if(S.essence<c)return;S.essence-=c;S.collection[i]=owned(i)+1;save();sfx('flip',CARD[i].rar);render();ACT.detail(i);toast('Carta creada','good');};
ACT.rec1=i=>{if(owned(i)<2)return;S.collection[i]--;S.essence+=DUST[CARD[i].rar];st.clamp();save();render();ACT.detail(i);};

/* ================= MAZOS ================= */
let edit=false;
V.mazos=()=>{const d=deck(),h=HERO[d.hero],e=deckError(d.cards,S.collection);
 const list=CARDS.filter(c=>owned(c.id)&&(!F.el||c.el===F.el)).sort((a,b)=>a.cost-b.cost||a.name.localeCompare(b.name));
 const cv=Array(10).fill(0);d.cards.forEach(i=>cv[CARD[i].cost]++);const mx=Math.max(4,...cv);
 return head('Biblioteca','20 cartas por mazo, hasta 3 copias de cada una.')+seg('mazos')+
 `<div class="chips decks">${S.decks.map((x,i)=>`<button class="${i===S.cur?'on':''}" data-a="dsel" data-v="${i}">${ava(x.hero)}<span>${esc(x.n)}<small>${x.cards.length}/20 · ${x.w||0}V ${x.l||0}D</small></span></button>`).join('')}${S.decks.length<6?'<button data-a="dnew">＋ Nuevo</button>':''}</div>
 <div class="panel dk"><button class="dh" data-a="dhero">${ava(d.hero,'lg')}</button><div><b>${h.n}</b><small>${h.p}: ${h.d}</small><div class="curve">${cv.slice(1).map((n,i)=>`<i style="height:${n/mx*100}%" title="Coste ${i+1}: ${n}"><small>${i+1}</small></i>`).join('')}</div></div></div>
 <div class="row l">${btn('Automático','dauto','','sm')}${btn('Renombrar','dname','','sm ghost')}${btn('Vaciar','dclear','','sm ghost')}${S.decks.length>1?btn('Borrar','ddel','','sm ghost bad'):''}</div>
 <div class="seg two"><button class="${edit?'':'on'}" data-a="dtab" data-v="">En el mazo (${d.cards.length})</button><button class="${edit?'on':''}" data-a="dtab" data-v="1">Añadir cartas</button></div>
 ${edit?chips(1)+`<div class="grid g4">${list.map(c=>{const n=inDeck(c.id),m=Math.min(3,owned(c.id));return `<div data-card="${c.id}" data-a="dput" data-v="${c.id}" class="${n>=m?'full':''}">${card(c.id,{mini:1,tag:n?`${n}/${m}`:''})}</div>`;}).join('')}</div>`
 :`<div class="rows">${[...new Set(d.cards)].sort((a,b)=>CARD[a].cost-CARD[b].cost).map(i=>`<div class="rw" style="--img:url(../${thumb(i)})" data-card="${i}"><b class="ccost">${CARD[i].cost}</b><span>${CARD[i].name}</span><em>×${inDeck(i)}</em><button data-a="dcut" data-v="${i}" aria-label="Quitar">−</button></div>`).join('')||'<p class="mut c">Mazo vacío. Usa «Automático» o añade cartas.</p>'}</div>`}
 <div class="foot ${e?'bad':'good'}"><span>${e||'Mazo listo para combatir'}</span>${btn('Combatir','go','arena','sm',e)}</div>`;};
const keep=()=>{save();const y=$('#view').scrollTop,x=$('.chips.decks')?.scrollLeft;render();$('#view').scrollTop=y;if(x)$('.chips.decks').scrollLeft=x;};
ACT.dsel=v=>{S.cur=+v;keep();};ACT.dtab=v=>{edit=!!v;if(edit)F.el='';keep();};
ACT.dnew=()=>{S.decks.push({n:'Mazo '+(S.decks.length+1),hero:'ignar',cards:[],w:0,l:0});S.cur=S.decks.length-1;edit=false;keep();};
ACT.dput=i=>{if(wasHeld())return;const d=deck();if(d.cards.length>=20)return toast('El mazo ya tiene 20 cartas.','bad');if(inDeck(i)>=Math.min(3,owned(i)))return toast('No puedes añadir más copias.','bad');d.cards.push(i);sfx('tap');keep();};
ACT.dcut=i=>{const d=deck();d.cards.splice(d.cards.lastIndexOf(i),1);sfx('tap');keep();};
ACT.dauto=()=>{const n=st.autoDeck();toast(n===20?'Mazo listo':'Te faltan cartas: '+n+'/20',n===20?'good':'bad');keep();};
ACT.dclear=()=>{deck().cards=[];keep();};
ACT.ddel=async()=>{if(await ask('¿Borrar este mazo?','Las cartas siguen en tu colección.','Borrar')){S.decks.splice(S.cur,1);S.cur=0;keep();}};
ACT.dname=()=>{modal(`<h2>Nombre del mazo</h2><input id="dn" maxlength="20" value="${esc(deck().n)}"><div class="row">${btn('Guardar','dnok')}</div>`);$('#dn').focus();};
ACT.dnok=()=>{deck().n=$('#dn').value.trim()||'Mi mazo';closeModal();keep();};
ACT.dhero=()=>heroPick('Elige héroe','sethero',deck().hero);
const heroPick=(t,a,c)=>modal(`<h2>${t}</h2><div class="heroes">${HEROES.map(h=>{const o=st.heroOpen(h.id);return `<button class="${c===h.id?'on':''}" ${o?'':'disabled'} data-a="${a}" data-v="${h.id}">${ava(h.id,'lg')}<span><b>${h.n}</b> <small>${h.t}</small><br>${o?`${h.p} (${h.cost}): ${h.d}`:`${lock} Completa ${REGIONS[h.region].n}`}</span></button>`;}).join('')}</div>`);
ACT.sethero=v=>{if(!st.heroOpen(v))return;deck().hero=v;closeModal();keep();};

/* ================= COLISEO ================= */
const ready=()=>{const e=deckError(deck().cards,S.collection);if(e){toast(e,'bad');ACT.go('mazos');return false;}gyro();return true;};
V.arena=()=>{const e=st.event(),d=deck(),x=S.draft,s=S.surv;
 return head('Coliseo','')+`<button class="cur" data-a="go" data-v="mazos">${ava(d.hero)}<span><small>Tu mazo</small><b>${esc(d.n)}</b></span><i>Cambiar ›</i></button>
 <div class="modes">
 <button class="md wide" data-a="go" data-v="mapa" style="--i:url(../art/map.webp)"><b>Campaña</b><small>${Math.min(20,nextNode())}/20 enemigos · ${stars()}★</small></button>
 <button class="md wide ev" data-a="event" style="--i:url(../${artUrl(e.v)})"><em>Evento · ${e.left} día${e.left>1?'s':''}</em><b>${e.n}</b><small>${e.d}<br>${e.wins<5?`Victoria ${e.wins+1}: ${e.wins===4?CARD[e.v].name+' alterna':'premio'}`:'Premios completados'}</small></button>
 <button class="md" data-a="go" data-v="portal:rank" style="--i:url(../art/f3.webp)"><b>Clasificatoria</b><small>En línea</small></button>
 <button class="md" data-a="go" data-v="draft" style="--i:url(../art/f0.webp)"><b>Draft</b><small>${x?`En curso: ${x.w}V ${x.l}D`:'Mazo al azar · 100'}</small></button>
 <button class="md wide" data-a="surv" style="--i:url(../art/f4.webp)"><b>Supervivencia</b><small>${s?`Ronda ${s.r} · ${s.hp} PV`:'Resiste con la misma vida'} · récord ${S.best}</small></button></div>
 <h3>Duelo rápido</h3><div class="riv">${RIVALS.map((r,i)=>`<button data-a="duel" data-v="${i}">${ava(r.av,'lg')}<span><b>${r.n}</b> <small>${r.t}</small><p>${r.d}</p><div class="pz">${prize(r.r)}</div></span></button>`).join('')}</div>`;};
ACT.duel=v=>{const r=RIVALS[v];if(!ready())return;const go=()=>ready()&&playLocal({mode:'Duelo',field:r.f,opp:{name:r.n,av:r.av,hero:r.hero,deck:aiDeck(r.els,r.w),hp:r.hp,max:r.hp,lv:r.lv},onEnd:w=>({gifts:award(w?r.r:{c:40,x:10}),again:'Revancha',go,to:'arena'})});go();};
ACT.event=()=>{const e=st.event();if(!ready())return;const h=HEROES.find(h=>h.el===e.el);
 playLocal({mode:'Evento',field:4,mod:e.mod,opp:{name:'Paladín de '+e.n,av:e.v,hero:h.id,deck:aiDeck([e.el,'Luz'],[45,33,17,5]),lv:Math.min(2,1+Math.floor(e.wins/3))},onEnd:w=>{
  let g;if(w){S.ev.n++;const i=S.ev.n;g=i<5?award(EVR[i-1]):i===5?award({v:[e.v,'a'],x:80}):award({c:120,x:30});}else g=award({c:30,x:10});
  return {gifts:g,again:'Otra vez',go:()=>ACT.event(),to:'arena'};}});};
/* La ronda se da por perdida al empezar y se devuelve al ganar: cerrar la app no evita la derrota. */
ACT.surv=()=>{if(!ready())return;const s=S.surv||{r:1,hp:30};S.surv=null;save();
 const h=HEROES[Math.floor(Math.random()*8)],w=[[62,29,8,1],[45,35,16,4],[28,37,26,9],[14,34,36,16]][Math.min(3,Math.floor((s.r-1)/3))],d=deck();
 playLocal({mode:'Supervivencia',field:s.r%5,me:{hero:d.hero,deck:d.cards,hp:s.hp,max:30},opp:{name:`${h.n} · ronda ${s.r}`,av:h.id,hero:h.id,deck:aiDeck([h.el],w),hp:20+s.r*2,max:20+s.r*2,lv:s.r<3?0:s.r<7?1:2},onEnd:(win,x)=>{
  if(!win)return {html:`<p>Resististe ${s.r-1} ronda${s.r===2?'':'s'}.</p>`,gifts:award({c:20,x:10}),again:'Empezar de nuevo',go:()=>ACT.surv(),to:'arena'};
  S.best=Math.max(S.best,s.r);S.surv={r:s.r+1,hp:Math.min(30,Math.round(x.hp*30)+8)};
  return {html:`<p>Ronda ${s.r} superada. Recuperas 8 PV y sigues con <b>${S.surv.hp}</b>.</p>`,gifts:award({c:50+s.r*20,x:20,...(s.r%5===0?{p:'premium'}:{})}),again:'Siguiente ronda',go:()=>ACT.surv(),to:'arena'};}});};

/* Draft */
const offer=()=>{const q=Math.random(),r=q<.06?3:q<.22?2:q<.52?1:0;return shuffle(CARDS.filter(c=>c.rar===r&&!c.off)).slice(0,3).map(c=>c.id);};
V.draft=()=>{const x=S.draft;
 if(!x)return head('Draft','','arena')+`<div class="panel c"><p>Elige un héroe y arma un mazo de 20 cartas escogiendo 1 de cada 3. Juega hasta 5 victorias o 2 derrotas: cuantas más ganes, mejor premio.</p><div class="row">${btn(`Empezar · ${coin}100`,'dfnew','','',S.coins<100)}</div></div>`;
 if(x.cards.length<20)return head('Draft',`Carta ${x.cards.length+1} de 20`,'arena')+`<div class="pick">${x.of.map(i=>`<div data-card="${i}" data-a="dfpick" data-v="${i}">${card(i,{mini:1,v:''})}<p>${rules(CARD[i])||CARD[i].desc}</p></div>`).join('')}</div><p class="mut c">Mantén pulsada una carta para verla en grande.</p><div class="mini5">${x.cards.map(i=>`<i style="background-image:url(${thumb(i)})" data-card="${i}"></i>`).join('')}</div>`;
 return head('Draft',`${x.w} victorias · ${x.l} derrotas`,'arena')+`<div class="panel c">${ava(x.hero,'lg')}<div class="pips">${[0,1,2,3,4].map(i=>`<i class="${i<x.w?'on':''}">★</i>`).join('')} &nbsp; ${[0,1].map(i=>`<i class="${i<x.l?'ko':''}">✕</i>`).join('')}</div><div class="row">${x.w>=5||x.l>=2?btn('Cobrar premio','dfend'):btn('Combatir','dffight')}</div></div><div class="mini5">${x.cards.map(i=>`<i style="background-image:url(${thumb(i)})" data-card="${i}"></i>`).join('')}</div>`;};
ACT.dfnew=()=>{if(S.coins>=100)heroPick('Héroe del draft','dfhero','');};
ACT.dfhero=h=>{if(S.coins<100||S.draft)return;S.coins-=100;S.draft={hero:h,cards:[],of:offer(),w:0,l:0};save();closeModal();render();};
ACT.dfpick=i=>{if(wasHeld())return;const x=S.draft;if(!x.of.includes(i))return;x.cards.push(i);x.of=offer();save();sfx('flip',CARD[i].rar>1?1:0);render();};
ACT.dffight=()=>{const x=S.draft;if(x.l>=2||x.w>=5)return;x.l++;save();const h=HEROES[Math.floor(Math.random()*8)];gyro();
 playLocal({mode:'Draft',field:x.w%5,me:{hero:x.hero,deck:x.cards},opp:{name:h.n+' el Aspirante',av:h.id,hero:h.id,deck:aiDeck(null,[45,32,17,6]),lv:x.w<2?1:2},onEnd:w=>{if(w){x.l--;x.w++;}return {html:`<p>Draft: ${x.w} victorias, ${x.l} derrotas.</p>`,gifts:award({x:w?30:10}),to:'draft'};}});};
ACT.dfend=()=>{const x=S.draft;if(!x||(x.w<5&&x.l<2))return;S.draft=null;gifts(award([{c:60},{c:120},{c:180,p:'basico'},{c:200,p:'premium'},{c:250,p:'premium',e:40},{c:350,p:'epico',e:80}][x.w]),'Premio del draft');render();};

/* ================= CAMPAÑA ================= */
const node=i=>{const r=REGIONS[Math.floor(i/4)],n=r.nodes[i%4];return {n:n[0],av:n[1],hp:n[2],t:n[3],r,ri:Math.floor(i/4),boss:i%4===3};};
const nextNode=()=>{let i=0;while(S.camp[i])i++;return i;};
const stars=()=>Object.values(S.camp).reduce((a,b)=>a+(b&1)+(b>>1&1)+(b>>2&1),0);
V.mapa=()=>{const nx=nextNode();return `<div class="pan map" id="mpan"><div class="scene"><img src="art/map.webp" alt="Mapa de Arcania">${NODEPOS.map(([x,y],i)=>{const n=node(i),b=S.camp[i]||0;return `<button class="nd ${n.boss?'boss':''} ${b?'done':i===nx?'now':'no'}" style="left:${x}%;top:${y}%" data-a="node" data-v="${i}" aria-label="${n.n}">${ava(n.av)}<small>${b?[1,2,4].map(k=>b&k?'★':'☆').join(''):i===nx?'¡Aquí!':lock}</small></button>`;}).join('')}</div></div>
 <div class="maphead"><button class="ic" data-a="go" data-v="ciudad" aria-label="Volver">‹</button><div><b>${nx<20?node(nx).r.n:'Arcania amanece'}</b><small>${nx<20?node(nx).r.txt:'Has devuelto la luz al reino. Gracias, héroe.'}</small></div><em>${stars()}/60★</em></div>`;};
V.mapa.after=()=>{const x=NODEPOS[Math.min(19,nextNode())][0],im=$('#mpan img'),f=()=>center('mpan',x);im.complete?f():im.onload=f;f();};
const creward=i=>({c:100+Math.floor(i/4)*50+(i%4)*15,x:40+Math.floor(i/4)*10,...(i%4===3?{p:i<8?'premium':i<16?'epico':'legendario',e:60}:{})});
ACT.node=v=>{const i=+v,n=node(i),b=S.camp[i]||0;if(i>nextNode())return toast('Derrota antes al enemigo anterior.','bad');const h=HEROES.find(h=>h.region===n.ri);
 modal(`<div class="nodem"><div class="nart" style="background-image:url(${artUrl(n.av)})"></div><small class="t3">${n.r.n}${n.boss?' · Jefe':''}</small><h2>${n.n}</h2><p>${n.t}</p>
 <div class="obj"><span class="${b&1?'on':''}">★ Gana</span><span class="${b&2?'on':''}">★ Con 15 PV o más</span><span class="${b&4?'on':''}">★ En 14 turnos o menos</span></div>
 <div class="pz">${n.r.els.map(elIcon).join('')} ${n.hp} PV &nbsp; ${b?`${coin}40`:prize(creward(i))}</div>${n.boss&&!b?`<p class="t3">Desbloquea a ${h.n}, ${h.t}</p>`:''}<div class="row">${btn('Combatir','cfight',i)}</div></div>`);};
ACT.cfight=v=>{const i=+v,n=node(i),R=n.ri;if(!ready())return;const h=HEROES.find(h=>h.el===n.r.el),w=[[80,18,2,0],[68,26,6,0],[52,34,12,2],[40,36,19,5],[28,36,27,9]][R].slice();if(n.boss)w[2]+=8;
 const dk=aiDeck(n.r.els,w);if(!dk.includes(n.av))dk[19]=n.av;
 playLocal({mode:'Campaña',field:n.r.f,opp:{name:n.n,av:n.av,hero:h.id,deck:dk,hp:n.hp,max:n.hp,lv:n.boss?2:R<1?0:R<4?1:2},onEnd:(win,x)=>{
  if(!win)return {gifts:award({c:25,x:10}),again:'Reintentar',go:()=>ACT.cfight(v),to:'mapa'};
  const old=S.camp[i]||0,nw=old|1|(x.hp*30>=15?2:0)|(x.turns<=14?4:0),add=[1,2,4].filter(k=>nw&k&&!(old&k)).length;S.camp[i]=nw;track('star',add);
  const g=award(old?{c:40,x:15}:creward(i));if(add&&old)g.push(...award({e:15*add}));
  if(n.boss&&!old)g.push('Nuevo héroe: '+HEROES.find(h=>h.region===R).n);
  return {html:`<div class="big3">${[1,2,4].map(k=>nw&k?'★':'☆').join('')}</div>${i===19&&!old?'<p>El Vacío se cierra. El campeón caído sonríe por última vez y Arcania vuelve a amanecer.</p>':''}`,gifts:g,again:i<19?'Siguiente':'',go:()=>{ACT.go('mapa');ACT.node(i+1);},to:'mapa'};}});};

/* ================= PERFIL ================= */
V.perfil=()=>{const s=S.stats,t=s.wins+s.losses;return head('Perfil','','ciudad')+`<div class="panel me"><button data-a="avpick" aria-label="Cambiar avatar">${ava(S.avatar,'lg')}</button><div><b>${S.title||'Sin título'}</b><small>Nivel ${level()} · ${S.xp%100}/100 XP</small><div class="bar"><i style="width:${S.xp%100}%"></i></div></div></div>
 <div class="stats">${[['Victorias',s.wins],['Derrotas',s.losses],['Acierto',t?Math.round(s.wins/t*100)+' %':'—'],['Sobres',s.packs],['Cartas',st.unique()+'/'+st.all().length],['Récord',S.best]].map(([a,b])=>`<div><b>${b}</b><small>${a}</small></div>`).join('')}</div>
 <h3>Títulos</h3><div class="titles">${TITLES.map(([n,d,f])=>{const o=f();return `<button class="${S.title===n?'on':''}" ${o?'':'disabled'} data-a="title" data-v="${n}"><b>${o?'':lock+' '}${n}</b><small>${d}</small></button>`;}).join('')}</div>
 <h3>Mazos</h3><div class="rows">${S.decks.map(d=>{const n=(d.w||0)+(d.l||0);return `<div class="hs">${ava(d.hero)}<span><b>${esc(d.n)}</b><small>${d.w||0} victorias · ${d.l||0} derrotas</small></span><em>${n?Math.round(d.w/n*100)+' %':'—'}</em></div>`;}).join('')}</div>
 <h3>Últimas partidas</h3><div class="rows">${S.hist.map(h=>`<div class="hs ${h.w?'w':'l'}"><span><b>${esc(h.o)}</b><small>${h.m} · ${esc(h.k)} · ${h.t} turnos</small></span><em>${h.w?'Victoria':'Derrota'}<small>${new Date(h.d).toLocaleDateString('es',{day:'numeric',month:'short'})}</small></em></div>`).join('')||'<p class="mut">Aún no has combatido.</p>'}</div>
 <h3>Ajustes</h3><div class="row l">${btn('Efectos: '+(S.sound?'sí':'no'),'snd','','sm ghost')}${btn('Música: '+(S.music?'sí':'no'),'mus','','sm ghost')}${btn('Cómo jugar','help','','sm ghost')}${st.hooks.admin?btn('Taller de cartas','go','taller','sm'):''}${window.deferredInstall?btn('Instalar app','install','','sm'):''}</div>`;};
ACT.title=t=>{S.title=S.title===t?'':t;save();st.hooks.profile?.();keepV();};
const keepV=()=>{const y=$('#view').scrollTop;render();$('#view').scrollTop=y;};
ACT.avpick=()=>modal(`<h2>Elige avatar</h2><div class="avs">${[...HEROES.filter(h=>st.heroOpen(h.id)).map(h=>h.id),...CARDS.filter(c=>owned(c.id)&&c.type==='Criatura').map(c=>c.id)].map(i=>`<button data-a="setav" data-v="${i}">${ava(i)}</button>`).join('')}</div>`);
ACT.setav=i=>{S.avatar=i;save();st.hooks.profile?.();closeModal();render();};
ACT.snd=()=>{S.sound=!S.sound;save();sfx('tap');keepV();};ACT.mus=()=>{S.music=!S.music;save();keepV();};
ACT.help=()=>modal(`<h2>Cómo jugar</h2><div class="help"><p><b>Objetivo.</b> Baja a 0 la vida del héroe rival.</p><p><b>Tu turno.</b> Ganas energía y robas una carta. Toca una carta para leerla y tócala otra vez para jugarla. Mantén pulsada cualquier carta para verla en grande.</p><p><b>Atacar.</b> Las criaturas con brillo verde pueden atacar: tócala y elige objetivo. El daño es su ataque (rojo) menos la defensa (azul) del objetivo, con un mínimo de 1. El objetivo contraataca.</p><p><b>Poder de héroe.</b> El botón junto a tu vida; una vez por turno.</p><p><b>Equipos y trampas.</b> El equipo mejora a una criatura tuya. La trampa queda oculta y salta sola.</p>${Object.entries(KW).map(([k,x])=>({k,...x})).map(k=>`<p><b>${ic(k.k)} ${k.n}.</b> ${k.d}</p>`).join('')}<p><b>Resonancia.</b> Al invocar junto a otra criatura del mismo elemento, obtienes un efecto extra; con dos o más, doble.</p>${Object.entries(SYN).map(([e,t])=>`<p>${elIcon(e)} ${e}: ${t}.</p>`).join('')}</div>`);
