import CUSTOM from './custom.js';
export const ELEMENTS={
  'Fuego':{hue:14,icon:'<path d="M12 3c1.4 2.4 4 4.1 4 7a4 4 0 1 1-8 0c0-1.2.5-2.2 1.2-3.2C9.8 8 10 9.1 11 9.2c-.4-2.1.1-4.4 1-6.2z"/>'},
  'Agua':{hue:208,icon:'<path d="M12 3s5 5.3 5 9a5 5 0 1 1-10 0c0-3.7 5-9 5-9z"/>'},
  'Naturaleza':{hue:138,icon:'<path d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14z"/><path d="M5 19c3-5 7-9 12-12"/>'},
  'Arcano':{hue:266,icon:'<path d="M12 3l1.7 6.3L20 11l-6.3 1.7L12 19l-1.7-6.3L4 11l6.3-1.7z"/><circle cx="19" cy="5" r="1"/>'},
  'Luz':{hue:44,icon:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/>'},
  'Oscuridad':{hue:288,icon:'<path d="M20 13A8 8 0 1 1 11 4a6.6 6.6 0 0 0 9 9z"/>'},
  'Tierra':{hue:30,icon:'<path d="M3 19 9 8l4 6 2-3 6 8z"/>'},
  'Electro':{hue:190,icon:'<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>'}
};
const BASE=[
 // FUEGO
 {id:'braza',name:'Brasa Viviente',el:'Fuego',type:'Criatura',cost:1,rar:0,atk:2,def:0,hp:2,desc:'Una chispa con hambre de hoguera.'},
 {id:'lanza',name:'Lanza Ígnea',el:'Fuego',type:'Hechizo',cost:2,rar:0,atk:0,def:0,hp:0,desc:'Inflige 3 de daño al héroe rival.',fx:{fh:3}},
 {id:'salamandra',name:'Salamandra de Ceniza',el:'Fuego',type:'Criatura',cost:2,rar:0,atk:3,def:1,hp:3,desc:'Nació del último rescoldo del volcán.'},
 {id:'wyrm',name:'Wyrm Magmático',el:'Fuego',type:'Criatura',cost:4,rar:1,atk:5,def:2,hp:5,desc:'Al invocarlo: 1 de daño a las criaturas rivales.',fx:{fa:1}},
 {id:'draco',name:'Draco Ígneo',el:'Fuego',type:'Criatura',cost:7,rar:2,atk:7,def:3,hp:9,desc:'Su rugido funde el acero y la esperanza.'},
 {id:'fenix',name:'Fénix Renaciente',el:'Fuego',type:'Criatura',cost:8,rar:3,atk:6,def:2,hp:8,desc:'Al invocarlo: restauras 6 de vida a tu héroe.',fx:{heal:6}},
 // AGUA
 {id:'gota',name:'Gota Centinela',el:'Agua',type:'Criatura',cost:1,rar:0,atk:1,def:2,hp:3,desc:'Pequeña, testaruda e imposible de hundir.'},
 {id:'corriente',name:'Corriente Helada',el:'Agua',type:'Hechizo',cost:2,rar:0,atk:0,def:0,hp:0,desc:'2 de daño al héroe rival. Robas 1 carta.',fx:{fh:2,draw:1}},
 {id:'serpiente',name:'Serpiente Abisal',el:'Agua',type:'Criatura',cost:3,rar:0,atk:3,def:2,hp:5,desc:'Guarda los secretos del fondo del mar.'},
 {id:'leviatan',name:'Leviatán Menor',el:'Agua',type:'Criatura',cost:5,rar:1,atk:6,def:2,hp:7,desc:'Menor entre los leviatanes. Sigue siendo enorme.'},
 {id:'triton',name:'Tritón Real',el:'Agua',type:'Criatura',cost:6,rar:2,atk:5,def:4,hp:8,desc:'Heredero de las siete mareas y de sus tormentas.',kw:['provocacion']},
 {id:'kraken',name:'Kraken Primordial',el:'Agua',type:'Criatura',cost:8,rar:3,atk:8,def:3,hp:10,desc:'El mar entero contiene la respiración cuando despierta.',kw:['congela']},
 // NATURALEZA
 {id:'brote',name:'Brote Anciano',el:'Naturaleza',type:'Criatura',cost:1,rar:0,atk:1,def:1,hp:4,desc:'Tiene tres días de edad y mil años de paciencia.'},
 {id:'espina',name:'Espina Selvática',el:'Naturaleza',type:'Criatura',cost:2,rar:0,atk:3,def:0,hp:2,desc:'La selva también sabe defenderse.',kw:['veneno']},
 {id:'druida',name:'Druida del Bosque',el:'Naturaleza',type:'Criatura',cost:3,rar:0,atk:2,def:2,hp:5,desc:'Al invocarlo: robas 1 carta.',fx:{draw:1}},
 {id:'unicornio',name:'Unicornio Lunar',el:'Naturaleza',type:'Criatura',cost:4,rar:2,atk:3,def:2,hp:6,desc:'Al invocarlo: restauras 4 de vida.',fx:{heal:4}},
 {id:'entsia',name:'Entsia Guardiana',el:'Naturaleza',type:'Criatura',cost:5,rar:1,atk:4,def:4,hp:9,desc:'Sus raíces ya estaban aquí antes que tú.',kw:['provocacion']},
 {id:'avatar-bosque',name:'Avatar del Bosque',el:'Naturaleza',type:'Criatura',cost:7,rar:3,atk:6,def:5,hp:10,desc:'Al invocarlo: tus criaturas ganan +1 ATQ, +1 DEF y +2 PV.',fx:{up:[1,1,2]}},
 // ARCANO
 {id:'aprendiz',name:'Aprendiz Errante',el:'Arcano',type:'Criatura',cost:1,rar:0,atk:2,def:0,hp:2,desc:'Ya ha memorizado tres hechizos. Y un cuarto a medias.'},
 {id:'dardo',name:'Dardo Arcano',el:'Arcano',type:'Hechizo',cost:1,rar:0,atk:0,def:0,hp:0,desc:'Inflige 2 de daño al héroe rival.',fx:{fh:2}},
 {id:'golem-runa',name:'Golem de Runas',el:'Arcano',type:'Criatura',cost:3,rar:0,atk:3,def:3,hp:5,desc:'Una sola palabra lo despierta. Otra lo detiene.'},
 {id:'hechicera',name:'Hechicera del Vacío',el:'Arcano',type:'Criatura',cost:4,rar:1,atk:4,def:1,hp:4,desc:'Al invocarla: robas 2 cartas.',fx:{draw:2}},
 {id:'espectro',name:'Espectro Arcano',el:'Arcano',type:'Criatura',cost:5,rar:2,atk:6,def:0,hp:5,desc:'Frágil como el cristal. Cortante como el filo.',kw:['escudo']},
 {id:'oraculo',name:'Oráculo Eterno',el:'Arcano',type:'Criatura',cost:6,rar:3,atk:3,def:4,hp:7,desc:'Al invocarlo: robas 2 cartas y restauras 4 de vida.',fx:{draw:2,heal:4}},
 // LUZ
 {id:'centinela',name:'Centinela del Alba',el:'Luz',type:'Criatura',cost:1,rar:0,atk:1,def:3,hp:3,desc:'El primer rayo del día lleva su nombre.',kw:['provocacion']},
 {id:'resplandor',name:'Resplandor Sagrado',el:'Luz',type:'Hechizo',cost:2,rar:0,atk:0,def:0,hp:0,desc:'Restauras 5 de vida a tu héroe.',fx:{heal:5}},
 {id:'paladin',name:'Paladín del Amanecer',el:'Luz',type:'Criatura',cost:3,rar:0,atk:3,def:2,hp:5,desc:'Su escudo brilla más cuando todo parece perdido.',kw:['escudo']},
 {id:'valquiria',name:'Valquiria Celeste',el:'Luz',type:'Criatura',cost:5,rar:1,atk:5,def:2,hp:6,desc:'Desciende entre relámpagos justo a tiempo.',kw:['prisa']},
 {id:'angel',name:'Ángel Serafín',el:'Luz',type:'Criatura',cost:7,rar:2,atk:6,def:4,hp:9,desc:'Seis alas, una sola orden: protege.',kw:['escudo']},
 {id:'sol',name:'Sol Invicto',el:'Luz',type:'Criatura',cost:8,rar:3,atk:7,def:5,hp:11,desc:'Al invocarlo: tus criaturas ganan +1 ATQ y +3 PV.',fx:{up:[1,0,3]}},
 // OSCURIDAD
 {id:'sombra',name:'Sombra Hambrienta',el:'Oscuridad',type:'Criatura',cost:1,rar:0,atk:2,def:0,hp:2,desc:'Se alimenta de la luz de las hogueras enemigas.',kw:['robo']},
 {id:'drenaje',name:'Drenaje Vital',el:'Oscuridad',type:'Hechizo',cost:3,rar:0,atk:0,def:0,hp:0,desc:'3 de daño al héroe rival y restauras 3 de vida.',fx:{fh:3,heal:3}},
 {id:'caballero',name:'Caballero del Eclipse',el:'Oscuridad',type:'Criatura',cost:4,rar:0,atk:4,def:3,hp:5,desc:'Juró lealtad a la noche eterna.'},
 {id:'nigromante',name:'Nigromante Pálido',el:'Oscuridad',type:'Criatura',cost:4,rar:2,atk:3,def:1,hp:5,desc:'Al invocarlo: robas 1 carta de las sombras.',fx:{draw:1}},
 {id:'dragon-umbrio',name:'Dragón Umbrío',el:'Oscuridad',type:'Criatura',cost:7,rar:2,atk:7,def:2,hp:8,desc:'Donde pisa, la luz olvida volver.'},
 {id:'vacio',name:'Señor del Vacío',el:'Oscuridad',type:'Criatura',cost:9,rar:3,atk:9,def:4,hp:12,desc:'Al invocarlo: 2 de daño a las criaturas rivales.',fx:{fa:2},kw:['robo']},
 // TIERRA
 {id:'roca',name:'Roca Viva',el:'Tierra',type:'Criatura',cost:1,rar:0,atk:0,def:3,hp:4,desc:'No ataca. No se mueve. No se inmuta.',kw:['provocacion']},
 {id:'punio',name:'Puño de Granito',el:'Tierra',type:'Hechizo',cost:2,rar:0,atk:0,def:0,hp:0,desc:'Inflige 3 de daño al héroe rival.',fx:{fh:3}},
 {id:'troll',name:'Troll de las Cumbres',el:'Tierra',type:'Criatura',cost:3,rar:0,atk:4,def:1,hp:6,desc:'Cobrar peaje es su forma de decir hola.'},
 {id:'golem-primordial',name:'Golem Primordial',el:'Tierra',type:'Criatura',cost:5,rar:1,atk:4,def:5,hp:9,desc:'Tan viejo que las montañas lo consultan a él.',kw:['provocacion']},
 {id:'basilisco',name:'Basilisco Anciano',el:'Tierra',type:'Criatura',cost:6,rar:2,atk:5,def:3,hp:8,desc:'Su mirada petrifica. Su paciencia, también.',kw:['veneno']},
 {id:'titan',name:'Titán de la Montaña',el:'Tierra',type:'Criatura',cost:8,rar:3,atk:7,def:6,hp:12,desc:'La montaña, de pie y furiosa.',kw:['provocacion']},
 // ELECTRO
 {id:'chispa',name:'Chispa Errante',el:'Electro',type:'Criatura',cost:1,rar:0,atk:2,def:0,hp:1,desc:'Brilla fuerte. Brilla poco.',kw:['prisa']},
 {id:'descarga',name:'Descarga Estática',el:'Electro',type:'Hechizo',cost:2,rar:0,atk:0,def:0,hp:0,desc:'2 de daño al héroe rival. Robas 1 carta.',fx:{fh:2,draw:1}},
 {id:'voltica',name:'Serpiente Voltica',el:'Electro',type:'Criatura',cost:3,rar:0,atk:4,def:0,hp:3,desc:'Toca el suelo y la tormenta la sigue.'},
 {id:'grifo',name:'Grifo de la Tormenta',el:'Electro',type:'Criatura',cost:4,rar:1,atk:5,def:1,hp:5,desc:'Caza dentro de las nubes eléctricas.'},
 {id:'djinn',name:'Djinn Eléctrico',el:'Electro',type:'Criatura',cost:6,rar:2,atk:6,def:1,hp:6,desc:'Concede deseos. La mayoría, con efectos secundarios.'},
 {id:'raiju',name:'Raiju Celestial',el:'Electro',type:'Criatura',cost:7,rar:3,atk:8,def:2,hp:7,desc:'El trueno que camina con patas.',kw:['prisa']}
];
const C='Criatura',H='Hechizo',E='Equipo',T='Trampa';
/* id, nombre, tipo, coste, rareza, [atq,def,pv], extra, ambientación */
const n=(id,name,type,cost,rar,st,x,desc)=>({id,name,type,cost,rar,atk:st?st[0]:0,def:st?st[1]:0,hp:st?st[2]:0,desc,...x});
const p='provocacion',s='escudo',r='robo',v='veneno',c='congela',z='prisa';
const NEW={
'Fuego':[
 n('zorro-brasa','Zorro de Brasas',C,2,0,[3,0,2],{kw:[z]},'Corre porque el suelo arde. El suelo arde porque corre.'),
 n('herrero','Herrero Volcánico',C,3,1,[3,2,4],{fx:{up:[1,0,0]}},'Templa el acero con el aliento de la montaña.'),
 n('bola-fuego','Bola de Fuego',H,3,0,0,{t:{dmg:5}},'Un clásico nunca falla. Casi nunca.'),
 n('sable-igneo','Espada Llameante',E,2,0,0,{eq:{st:[3,0,0]}},'Se envaina en agua. O no se envaina.'),
 n('mina-magma','Trampa de Magma',T,2,1,0,{trap:{on:'attack',dmg:4}},'Un paso en falso y el suelo responde.'),
 n('cerbero','Cerbero Infernal',C,5,1,[5,1,6],{kw:[z]},'Tres cabezas, un solo apetito.'),
 n('ifrit','Ifrit Desatado',C,6,2,[6,2,6],{fx:{fa:2}},'La lámpara era para protegernos a nosotros.'),
 n('meteoros','Lluvia de Meteoros',H,6,2,0,{fx:{fa:4,fh:2}},'El cielo también sabe odiar.'),
 n('ignarion','Ignarion, Rey Dragón',C,9,3,[9,4,10],{fx:{fh:3,fa:1}},'Los volcanes son sus nidos abandonados.')],
'Agua':[
 n('medusa','Medusa Luminosa',C,2,0,[1,1,4],{kw:[v]},'Bella como un farol. Letal como un descuido.'),
 n('pirata','Pirata de Coral',C,3,0,[4,1,4],{},'El mar le debe dinero.'),
 n('ventisca','Ventisca',H,3,1,0,{fx:{frz:9}},'Incluso el tiempo se queda quieto.'),
 n('tridente','Tridente de Marea',E,3,1,0,{eq:{st:[2,1,1],kw:[c]}},'Tres puntas, mil naufragios.'),
 n('remolino','Remolino Traicionero',T,2,0,0,{trap:{on:'attack',cancel:1,frz:1}},'La calma era la advertencia.'),
 n('sirena','Sirena Hipnótica',C,4,1,[3,1,5],{fx:{rfrz:1}},'Su canción tiene una sola estrofa: ven.'),
 n('tortuga','Tortuga Isla',C,6,2,[3,5,12],{kw:[p]},'Tres aldeas viven sobre ella sin saberlo.'),
 n('elemental-hielo','Elemental de Hielo',C,5,2,[5,2,6],{kw:[c]},'El invierno con brazos.'),
 n('reina-mareas','Reina de las Mareas',C,7,3,[5,4,9],{fx:{frz:9}},'La luna le obedece a ella.')],
'Naturaleza':[
 n('lobo','Lobo del Musgo',C,2,0,[3,1,2],{},'Nunca caza solo; el bosque entero corre con él.'),
 n('seta','Hongo Tóxico',C,1,0,[1,0,3],{kw:[v]},'Comestible. Una vez.'),
 n('enredadera','Enredadera Voraz',T,2,0,0,{trap:{on:'summon',dmg:2,psn:1}},'No es que crezca rápido. Es que tiene hambre.'),
 n('abrazo','Abrazo del Bosque',H,3,0,0,{fx:{up:[0,0,3],heal:3}},'Respira hondo. Ya estás en casa.'),
 n('corteza','Armadura de Corteza',E,2,0,0,{eq:{st:[0,2,3]}},'Mil anillos de paciencia.'),
 n('arquera','Arquera Élfica',C,3,1,[3,1,3],{fx:{rdmg:2}},'Dispara antes de que hagas ruido.'),
 n('oso','Oso Ancestral',C,5,1,[5,2,8],{kw:[p]},'En su lomo crecen robles.'),
 n('hidra','Hidra del Pantano',C,6,2,[6,2,9],{kw:[v]},'Cortar cabezas es, en general, un error.'),
 n('gaia','Gaia, Madre Viviente',C,9,3,[6,5,13],{kw:[p],fx:{heal:8}},'Todo lo que pisas es ella.')],
'Arcano':[
 n('familiar','Gato Familiar',C,1,0,[1,1,2],{},'Sabe más magia que su dueño, pero prefiere dormir.'),
 n('grimorio','Grimorio Vivo',C,2,0,[1,2,3],{fx:{draw:1}},'Muerde a quien dobla las páginas.'),
 n('rayo-prisma','Rayo Prismático',H,4,1,0,{t:{dmg:7}},'Siete colores, un agujero.'),
 n('baculo','Báculo Estelar',E,3,1,0,{eq:{st:[3,1,1]}},'Una estrella aceptó vivir en su punta.'),
 n('contrahechizo','Contrahechizo',T,3,2,0,{trap:{on:'spell',cancel:1}},'«No», dijo el mago. Y no fue.'),
 n('gargola','Gárgola Rúnica',C,4,0,[3,3,6],{kw:[p]},'Vigila catedrales que ya no existen.'),
 n('tejedora','Tejedora del Tiempo',C,5,2,[4,2,6],{fx:{en:2,draw:1}},'Ayer decidió ganar mañana.'),
 n('espejo','Duelista Espejado',C,4,1,[4,1,4],{kw:[s]},'Lucha contra ti, contigo.'),
 n('archimago','Archimago Zephyr',C,8,3,[6,3,8],{fx:{fa:2,draw:2}},'Olvidó más conjuros de los que existen.')],
'Luz':[
 n('acolita','Acólita Solar',C,2,0,[1,1,4],{fx:{heal:2}},'Su fe cabe en una vela.'),
 n('leon','León Radiante',C,4,0,[4,2,5],{},'Su melena amanece antes que el sol.'),
 n('bendicion','Bendición',H,3,1,0,{fx:{sh:1}},'Que ninguna hoja os encuentre.'),
 n('egida','Égida Sagrada',E,2,0,0,{eq:{st:[0,2,1],kw:[s]}},'Forjada con una promesa.'),
 n('juicio','Juicio Divino',T,3,1,0,{trap:{on:'hero',dmg:5}},'La balanza siempre ve.'),
 n('pegaso','Pegaso Alado',C,4,1,[4,1,4],{kw:[z]},'Galopa donde se acaba el camino.'),
 n('inquisidora','Inquisidora Áurea',C,5,2,[5,3,6],{fx:{rdmg:3}},'No pregunta dos veces.'),
 n('guardian-templo','Guardián del Templo',C,6,2,[4,5,10],{kw:[p]},'Nadie ha contado los siglos que lleva de pie.'),
 n('aurora','Aurora, Arcángel del Alba',C,9,3,[8,4,10],{kw:[s],fx:{sh:1,heal:5}},'La primera luz tenía nombre.')],
'Oscuridad':[
 n('murcielago','Murciélago Vampiro',C,2,0,[2,0,3],{kw:[r]},'Pequeño mordisco, larga noche.'),
 n('esqueleto','Guerrero Esquelético',C,2,0,[3,1,2],{},'Morir no le quitó las ganas.'),
 n('maldicion','Maldición Marchita',H,2,0,0,{t:{dmg:2,psn:1}},'Empieza por los dedos.'),
 n('guadana','Guadaña del Segador',E,4,2,0,{eq:{st:[3,0,2],kw:[r]}},'Cosecha fuera de temporada.'),
 n('pacto','Pacto de Sangre',T,2,1,0,{trap:{on:'hero',fh:3,heal:3}},'Firmado por ambas partes. Una no lo sabía.'),
 n('vampiresa','Condesa Vampira',C,5,1,[5,1,6],{kw:[r]},'Te invita a cenar.'),
 n('banshee','Banshee Doliente',C,4,1,[3,1,4],{fx:{fa:1}},'Llora por ti, por adelantado.'),
 n('liche','Rey Liche',C,7,2,[6,3,8],{fx:{fa:1,draw:1}},'Su reino no tiene súbditos: tiene reservas.'),
 n('parca','La Parca',C,8,3,[8,2,9],{kw:[v,r]},'Siempre puntual.')],
'Tierra':[
 n('topo','Topo Excavador',C,2,0,[2,2,3],{},'Conoce la puerta trasera de todos los castillos.'),
 n('escarabajo','Escarabajo de Cuarzo',C,3,0,[2,3,4],{kw:[p]},'Vale su peso en gemas. Literalmente.'),
 n('terremoto','Terremoto',H,4,1,0,{fx:{fa:3}},'La tierra se encoge de hombros.'),
 n('martillo','Martillo de Obsidiana',E,3,0,0,{eq:{st:[2,1,2]}},'Resuelve casi todas las discusiones.'),
 n('foso','Foso Oculto',T,2,0,0,{trap:{on:'summon',dmg:4}},'Tan sencillo. Tan eficaz.'),
 n('rinoceronte','Rinoceronte Acorazado',C,5,1,[5,3,6],{kw:[s]},'No conoce la palabra «rodear».'),
 n('ciclope','Cíclope Rompemontes',C,6,2,[7,2,8],{},'Un ojo le basta para encontrarte.'),
 n('gemas','Guardián de Gemas',C,5,2,[4,4,7],{kw:[s]},'Cada faceta recuerda a un ladrón.'),
 n('behemot','Behemot Tectónico',C,9,3,[9,5,13],{kw:[p]},'Los mapas se dibujan a su alrededor.')],
'Electro':[
 n('anguila','Anguila Voltaica',C,2,0,[3,0,3],{},'No la toques. En serio.'),
 n('inventor','Gnomo Inventor',C,3,0,[2,1,4],{fx:{draw:1}},'Funciona el 60 % de las veces, siempre.'),
 n('cadena','Relámpago en Cadena',H,3,1,0,{fx:{fa:2,fh:1}},'Salta de uno a otro buscando conversación.'),
 n('guanteletes','Guanteletes de Trueno',E,2,1,0,{eq:{st:[2,0,0],kw:[z]}},'Aplaudir está prohibido.'),
 n('bobina','Bobina Trampa',T,2,0,0,{trap:{on:'attack',dmg:2,frz:1}},'Clic.'),
 n('halcon','Halcón del Rayo',C,3,1,[4,0,3],{kw:[z]},'Primero lo ves. Después lo oyes.'),
 n('coloso','Coloso Galvánico',C,6,2,[6,4,7],{},'Mil tormentas atornilladas entre sí.'),
 n('jinete','Jinete de Tempestades',C,5,2,[6,1,5],{kw:[z]},'Cabalga la nube negra.'),
 n('keraunos','Keraunos, Señor del Trueno',C,9,3,[8,3,10],{fx:{fa:3,fh:3}},'El último sonido que oye la montaña.')]
};
export const CARDS=[...BASE];
for(const el in NEW)NEW[el].forEach(k=>CARDS.push({el,...k}));
/* En las cartas originales con efecto, la descripción era el propio texto de reglas. */
CARDS.forEach(k=>{if(k.fx&&/Inflige|daño|invocarl|Restauras/.test(k.desc))k.desc='';});
CUSTOM.forEach(k=>CARDS.push({...k}));
export const CARD={};CARDS.forEach(k=>CARD[k.id]=k);
/* ---------- edición desde el Taller ----------
   Los cambios se guardan en el servidor y se aplican encima de estos datos, iguales para todos. */
const ORIG=JSON.parse(JSON.stringify(CARD));
export function applyEdits(map){
 for(const k of CARDS){const o=ORIG[k.id],e=map&&Object.hasOwn(map,k.id)?map[k.id]:null;for(const x in k)delete k[x];Object.assign(k,JSON.parse(JSON.stringify(o)),e?JSON.parse(JSON.stringify(e)):{});if(e)for(const x of ['kw','fx','t','eq','trap','off','face'])if(!(x in e))delete k[x];k.id=o.id;}
}
export const original=id=>JSON.parse(JSON.stringify(ORIG[id]));
export const TYPES=[C,H,E,T];
export const FXK={fh:['Daño al héroe rival',10],fa:['Daño a todas las criaturas rivales',6],rdmg:['Daño a una criatura al azar',10],heal:['Curar a tu héroe',12],draw:['Robar cartas',3],en:['Energía extra',3],sh:['Escudo a tus criaturas',1],frz:['Congelar a todas las rivales',1],rfrz:['Congelar a una al azar',1]};
export const TRK={dmg:['Daño a la criatura',12],fh:['Daño al héroe rival',10],heal:['Curar a tu héroe',12],frz:['Congelarla',1],psn:['Envenenarla',1],cancel:['Anular la acción',1]};
export const TGK={dmg:['Daño a la criatura elegida',12],frz:['Congelarla',1],psn:['Envenenarla',1]};
export const TRON={attack:'Cuando te atacan',summon:'Cuando invocan',spell:'Cuando lanzan un hechizo',hero:'Cuando atacan a tu héroe'};
export const FACES={marco:'Con marco',completa:'Arte completo',limpia:'Solo mi imagen'};
/* Deja una carta en forma válida pase lo que pase: la usan el Taller y el servidor. */
export function cleanCard(o){
 const int=(v,a,b)=>Math.min(b,Math.max(a,Math.round(Number(v))||0)),txt=(v,m)=>String(v??'').replace(/[<>&"`\\\u0000-\u001f]/g,'').trim().slice(0,m);
 const pick=(x,K)=>{const r={};for(const k in K){const v=int(x?.[k],0,K[k][1]);if(v)r[k]=v;}return r;},some=x=>Object.keys(x).length>0,kws=x=>Array.isArray(x)?Object.keys(KW).filter(w=>x.includes(w)):[];
 const st=x=>[0,1,2].map(i=>int(x?.[i],0,6)),r={name:txt(o.name,28)||'Sin nombre',el:Object.hasOwn(ELEMENTS,o.el)?o.el:'Arcano',type:TYPES.includes(o.type)?o.type:C,cost:int(o.cost,0,9),rar:int(o.rar,0,3),atk:0,def:0,hp:0,desc:txt(o.desc,120)};
 if(r.type===C){r.atk=int(o.atk,0,15);r.def=int(o.def,0,10);r.hp=int(o.hp,1,20);const k=kws(o.kw);if(k.length)r.kw=k;}
 if(r.type===C||r.type===H){const f=pick(o.fx,FXK),u=st(o.fx?.up);if(u.some(Boolean))f.up=u;if(some(f))r.fx=f;}
 if(r.type===H){const t=pick(o.t,TGK);if(some(t))r.t=t;if(!r.t&&!r.fx)r.fx={fh:1};}
 if(r.type===E){r.eq={st:st(o.eq?.st)};const k=kws(o.eq?.kw);if(k.length)r.eq.kw=k;if(!k.length&&!r.eq.st.some(Boolean))r.eq.st=[1,0,0];}
 if(r.type===T){const t=pick(o.trap,TRK);r.trap={on:Object.hasOwn(TRON,o.trap?.on)?o.trap.on:'attack',...(some(t)?t:{dmg:1})};}
 if(o.off)r.off=1;if(Object.hasOwn(FACES,o.face)&&o.face!=='marco')r.face=o.face;
 return r;
}
export const RAR=['Común','Rara','Épica','Legendaria'];
export const KW={
 provocacion:{n:'Provocación',i:'⛨',d:'Los rivales deben atacarla antes que a cualquier otro objetivo.'},
 escudo:{n:'Escudo',i:'◈',d:'Ignora la primera herida que reciba.'},
 robo:{n:'Robo de vida',i:'♥',d:'Tu héroe se cura tanto como el daño que inflige.'},
 veneno:{n:'Veneno',i:'☠',d:'Envenena a quien hiere: 2 de daño al inicio de cada turno de su dueño.'},
 congela:{n:'Congelación',i:'❄',d:'Quien resulte herido pierde su próximo ataque.'},
 prisa:{n:'Prisa',i:'»',d:'Puede atacar en el turno en que se invoca.'}
};
export const SYN={
 'Fuego':'+1 ATQ','Agua':'+1 DEF y +2 PV','Naturaleza':'tus otras criaturas ganan +1 PV','Arcano':'2 de daño al héroe rival',
 'Luz':'tu héroe se cura 2','Oscuridad':'drenas 2 al héroe rival','Tierra':'+1 PV','Electro':'2 de daño a una criatura rival al azar'
};
export const HEROES=[
 {id:'ignar',n:'Ignar',el:'Fuego',t:'Señor de la Guerra',p:'Llamarada',d:'2 de daño al héroe rival.',cost:2,fx:{fh:2}},
 {id:'nerea',n:'Nerea',el:'Agua',t:'Sacerdotisa del Mar',p:'Escarcha',d:'Congela a una criatura rival.',cost:1,tgt:'e',t2:{frz:1},region:2},
 {id:'silvana',n:'Silvana',el:'Naturaleza',t:'Reina Cazadora',p:'Vigor',d:'Una criatura tuya gana +1 ATQ y +2 PV.',cost:2,tgt:'p',st:[1,0,2],region:0},
 {id:'orvan',n:'Orvan',el:'Arcano',t:'Archivista Eterno',p:'Visión',d:'Robas 1 carta.',cost:1,fx:{draw:1}},
 {id:'aurelia',n:'Aurelia',el:'Luz',t:'Paladín del Sol',p:'Plegaria',d:'Tu héroe se cura 3.',cost:2,fx:{heal:3}},
 {id:'morvath',n:'Morvath',el:'Oscuridad',t:'Nigromante Real',p:'Marchitar',d:'3 de daño a una criatura rival; pierdes 1 PV.',cost:1,tgt:'e',t2:{dmg:3},self:1,region:4},
 {id:'bromgar',n:'Bromgar',el:'Tierra',t:'Rey bajo la Montaña',p:'Baluarte',d:'Una criatura tuya gana Escudo.',cost:3,tgt:'p',kw:'escudo',region:1},
 {id:'voltia',n:'Voltia',el:'Electro',t:'Maga de Tormentas',p:'Chispazo',d:'1 de daño a dos criaturas rivales al azar.',cost:1,fx:{rdmg:1,rn:2},region:3}
];
export const HERO={};HEROES.forEach(h=>HERO[h.id]=h);

/* Texto de reglas generado desde los datos: así nunca se contradice con lo que hace la carta. */
export function rules(k){
 const o=[],f=k.fx||{};
 (k.kw||[]).forEach(w=>o.push(KW[w].n));
 const q=[];
 if(f.fh)q.push(`${f.fh} de daño al héroe rival`);
 if(f.fa)q.push(`${f.fa} de daño a las criaturas rivales`);
 if(f.rdmg)q.push(`${f.rdmg} de daño a una criatura rival al azar`);
 if(f.rfrz)q.push('congela a una criatura rival al azar');
 if(f.frz)q.push('congela a todas las criaturas rivales');
 if(f.heal)q.push(`curas ${f.heal}`);
 if(f.up)q.push(`tus criaturas ganan ${stat(f.up)}`);
 if(f.sh)q.push('tus criaturas ganan Escudo');
 if(f.draw)q.push(`robas ${f.draw}`);
 if(f.en)q.push(`+${f.en} energía`);
 if(q.length)o.push((k.type==='Criatura'?'Al invocar: ':'')+cap(q.join(', '),k.type!=='Criatura'));
 if(k.t){const a=[];if(k.t.dmg)a.push(`${k.t.dmg} de daño a una criatura rival`);if(k.t.psn)a.push('la envenena');if(k.t.frz)a.push('la congela');o.push(cap(a.join(' y '),1));}
 if(k.eq)o.push(`Equipa: ${[stat(k.eq.st),...(k.eq.kw||[]).map(w=>KW[w].n)].filter(Boolean).join(', ')}`);
 if(k.trap){const t=k.trap,a=[];if(t.cancel)a.push('lo anulas');if(t.dmg)a.push(`${t.dmg} de daño a esa criatura`);if(t.frz)a.push('la congelas');if(t.psn)a.push('la envenenas');if(t.fh)a.push(`${t.fh} de daño al héroe rival`);if(t.heal)a.push(`curas ${t.heal}`);
  o.push(`${{attack:'Si te atacan',summon:'Si invocan',spell:'Si lanzan un hechizo',hero:'Si atacan a tu héroe'}[t.on]}: ${a.join(', ')}`);}
 return o.map(x=>x+'.').join(' ');
}
const stat=a=>[['ATQ',a[0]],['DEF',a[1]],['PV',a[2]]].filter(x=>x[1]).map(x=>`+${x[1]} ${x[0]}`).join(' ');
const cap=(t,y)=>y?t[0].toUpperCase()+t.slice(1):t;

export const STARTER=['braza','gota','brote','aprendiz','centinela','sombra','roca','chispa','lanza','dardo','salamandra','salamandra','serpiente','druida','golem-runa','paladin','troll','descarga','punio','corriente'];
export function deckError(ids,col){
 if(!Array.isArray(ids)||ids.length!==20)return 'El mazo debe tener 20 cartas.';
 const m={};
 for(const i of ids){if(!Object.hasOwn(CARD,i))return 'Carta desconocida.';m[i]=(m[i]||0)+1;if(m[i]>3)return 'Máximo 3 copias por carta.';if(col&&(col[i]||0)<m[i])return 'No posees todas las cartas del mazo.';}
 return '';
}
export const TIERS=[['Bronce',0],['Plata',1050],['Oro',1150],['Platino',1275],['Diamante',1400],['Leyenda',1600]];
export function tier(x){let i=0;TIERS.forEach((t,k)=>{if(x>=t[1])i=k;});return {i,n:TIERS[i][0],next:TIERS[i+1]?.[1]};}
