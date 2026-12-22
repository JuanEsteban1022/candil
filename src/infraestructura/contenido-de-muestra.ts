// BANCO DE CONTENIDO DE MUESTRA de HU-002 (b): 14 temas × 3 niveles × 2 disciplinas.
// Solo sirve para construir y probar la pantalla. El contenido real (66 días) lo reemplaza
// con un banco del mismo tipo y el modo secuencial de `crearContenidoDelDia`, sin tocar la
// pantalla (spec R15 y R16).
//
// - Salmos: Reina-Valera 1909 (dominio público), con ortografía actual. **TODAS las citas
//   están pendientes de verificar contra una edición antes de publicar la app** (se escribieron
//   de memoria): la comprobación literal es una tarea pendiente (ver CONTEXT.md).
// - Oraciones guiadas: textos originales. Tono de gracia: sin culpa ni exigencias.
// - Los tres niveles de un tema comparten el tema: solo cambia la extensión (spec R16b).

import type { BancoDeContenido, TextosDelDia } from '../dominio/contenido';

// ───────────────────────── Lectura de un Salmo ─────────────────────────

const quedarte = (paso2: string, paso3 = 'Quédate un minuto en silencio con esa frase.') =>
  `Para quedarte en él:\n1. Lee otra vez, más despacio, y detente donde algo te llame la atención.\n2. ${paso2}\n3. ${paso3}\n4. Termina con una palabra de gracias, por pequeña que sea.`;

const lecturaDespacio = 'Lee despacio y quédate con la frase que más te hable hoy.';

function salmo(partes: {
  corto: string;
  citaCorta: string;
  medio: string;
  citaMedia: string;
  largo: string;
  citaLarga: string;
  paso2: string;
  paso3?: string;
}): TextosDelDia {
  return {
    '15 segundos': `${partes.corto}\n\n${partes.citaCorta}`,
    '1 minuto': `${partes.medio}\n\n${partes.citaMedia}\n\n${lecturaDespacio}`,
    '5 minutos': `${partes.largo}\n\n${partes.citaLarga}\n\n${quedarte(partes.paso2, partes.paso3)}`,
  };
}

const SALMOS: TextosDelDia[] = [
  // 1 · Salmo 23: pastor y reposo
  salmo({
    corto: 'Jehová es mi pastor; nada me faltará.',
    citaCorta: 'Salmo 23:1',
    medio:
      'Jehová es mi pastor; nada me faltará. En lugares de delicados pastos me hará yacer; junto a aguas de reposo me pastoreará. Confortará mi alma; me guiará por sendas de justicia por amor de su nombre.',
    citaMedia: 'Salmo 23:1-3',
    largo:
      'Jehová es mi pastor; nada me faltará. En lugares de delicados pastos me hará yacer; junto a aguas de reposo me pastoreará. Confortará mi alma; me guiará por sendas de justicia por amor de su nombre. Aunque ande en valle de sombra de muerte, no temeré mal alguno, porque tú estarás conmigo; tu vara y tu cayado me infundirán aliento. Aderezarás mesa delante de mí en presencia de mis angustiadores; ungiste mi cabeza con aceite; mi copa está rebosando. Ciertamente el bien y la misericordia me seguirán todos los días de mi vida, y en la casa de Jehová moraré por largos días.',
    citaLarga: 'Salmo 23',
    paso2: 'Pregúntate en qué necesitas hoy que Dios te guíe o te dé reposo.',
  }),
  // 2 · Salmo 121: socorro
  salmo({
    corto:
      'Alzaré mis ojos a los montes, de donde vendrá mi socorro. Mi socorro viene de Jehová, que hizo los cielos y la tierra.',
    citaCorta: 'Salmo 121:1-2',
    medio:
      'Alzaré mis ojos a los montes, de donde vendrá mi socorro. Mi socorro viene de Jehová, que hizo los cielos y la tierra. No dará tu pie al resbaladero; ni se dormirá el que te guarda. He aquí, no se adormecerá ni dormirá el que guarda a Israel.',
    citaMedia: 'Salmo 121:1-4',
    largo:
      'Alzaré mis ojos a los montes, de donde vendrá mi socorro. Mi socorro viene de Jehová, que hizo los cielos y la tierra. No dará tu pie al resbaladero; ni se dormirá el que te guarda. He aquí, no se adormecerá ni dormirá el que guarda a Israel. Jehová es tu guardador; Jehová es tu sombra a tu mano derecha. El sol no te fatigará de día, ni la luna de noche. Jehová te guardará de todo mal; él guardará tu alma. Jehová guardará tu salida y tu entrada desde ahora y para siempre.',
    citaLarga: 'Salmo 121',
    paso2: 'Piensa en algo de hoy para lo que necesitas ayuda y ponlo en sus manos.',
  }),
  // 3 · Salmo 46: refugio y quietud
  {
    '15 segundos': 'Dios es nuestro amparo y fortaleza, pronto auxilio en las tribulaciones.\n\nSalmo 46:1',
    '1 minuto': `Dios es nuestro amparo y fortaleza, pronto auxilio en las tribulaciones.\n\nEstad quietos, y conoced que yo soy Dios.\n\nSalmo 46:1 y 10\n\n${lecturaDespacio}`,
    '5 minutos': `Dios es nuestro amparo y fortaleza, pronto auxilio en las tribulaciones.\n\nEstad quietos, y conoced que yo soy Dios.\n\nJehová de los ejércitos es con nosotros; nuestro refugio es el Dios de Jacob.\n\nSalmo 46:1, 10 y 11\n\nPara quedarte en él:\n1. Lee otra vez, más despacio, y detente donde algo te llame la atención.\n2. Respira hondo tres veces y deja que el ritmo del día baje un poco.\n3. Quédate un minuto en silencio con «Estad quietos».\n4. Termina con una palabra de gracias, por pequeña que sea.`,
  },
  // 4 · Salmo 91: abrigo
  salmo({
    corto: 'El que habita al abrigo del Altísimo morará bajo la sombra del Omnipotente.',
    citaCorta: 'Salmo 91:1',
    medio:
      'El que habita al abrigo del Altísimo morará bajo la sombra del Omnipotente. Diré yo a Jehová: Esperanza mía, y castillo mío; mi Dios, en quien confiaré.',
    citaMedia: 'Salmo 91:1-2',
    largo:
      'El que habita al abrigo del Altísimo morará bajo la sombra del Omnipotente. Diré yo a Jehová: Esperanza mía, y castillo mío; mi Dios, en quien confiaré. Y él te librará del lazo del cazador, de la peste destructora. Con sus plumas te cubrirá, y debajo de sus alas estarás seguro; escudo y adarga es su verdad.',
    citaLarga: 'Salmo 91:1-4',
    paso2: 'Piensa en algo que hoy te hace sentir expuesto y ponlo bajo su abrigo.',
  }),
  // 5 · Salmo 27: luz y esperar
  salmo({
    corto: 'Jehová es mi luz y mi salvación; ¿de quién temeré?',
    citaCorta: 'Salmo 27:1',
    medio:
      'Jehová es mi luz y mi salvación; ¿de quién temeré? Jehová es la fortaleza de mi vida; ¿de quién he de atemorizarme? Aguarda a Jehová; esfuérzate, y aliéntese tu corazón; sí, espera a Jehová.',
    citaMedia: 'Salmo 27:1 y 14',
    largo:
      'Jehová es mi luz y mi salvación; ¿de quién temeré? Jehová es la fortaleza de mi vida; ¿de quién he de atemorizarme? Una cosa he demandado a Jehová, ésta buscaré: que esté yo en la casa de Jehová todos los días de mi vida, para contemplar la hermosura de Jehová. Hubiera yo desmayado, si no creyese que veré la bondad de Jehová en la tierra de los vivientes. Aguarda a Jehová; esfuérzate, y aliéntese tu corazón; sí, espera a Jehová.',
    citaLarga: 'Salmo 27:1, 4, 13 y 14',
    paso2: 'Pregúntate qué te hace falta esperar con ánimo en estos días.',
  }),
  // 6 · Salmo 34: gustar y ver
  salmo({
    corto: 'Gustad, y ved que es bueno Jehová.',
    citaCorta: 'Salmo 34:8',
    medio:
      'Bendeciré a Jehová en todo tiempo; su alabanza será siempre en mi boca. Busqué a Jehová, y él me oyó, y me libró de todos mis temores. Gustad, y ved que es bueno Jehová.',
    citaMedia: 'Salmo 34:1, 4 y 8',
    largo:
      'Bendeciré a Jehová en todo tiempo; su alabanza será siempre en mi boca. En Jehová se gloriará mi alma; lo oirán los mansos, y se alegrarán. Engrandeced a Jehová conmigo, y ensalcemos su nombre a una. Busqué a Jehová, y él me oyó, y me libró de todos mis temores. A él miraron y fueron alumbrados; y sus rostros no se avergonzaron. Este pobre clamó, y lo oyó Jehová, y lo libró de todas sus angustias. El ángel de Jehová acampa en derredor de los que le temen, y los defiende. Gustad, y ved que es bueno Jehová.',
    citaLarga: 'Salmo 34:1-8',
    paso2: 'Recuerda algo bueno que probaste hoy o esta semana y dale gracias por ello.',
  }),
  // 7 · Salmo 139: me conoces
  salmo({
    corto: 'Jehová, tú me has examinado y conocido.',
    citaCorta: 'Salmo 139:1',
    medio:
      'Jehová, tú me has examinado y conocido. Tú has conocido mi sentarme y mi levantarme; has entendido desde lejos mis pensamientos. Mi senda y mi acostarme has rodeado, y estás enterado de todos mis caminos.',
    citaMedia: 'Salmo 139:1-3',
    largo:
      'Jehová, tú me has examinado y conocido. Tú has conocido mi sentarme y mi levantarme; has entendido desde lejos mis pensamientos. Mi senda y mi acostarme has rodeado, y estás enterado de todos mis caminos. Pues aún no está la palabra en mi lengua, y he aquí, oh Jehová, tú la sabes toda. Detrás y delante me guarneciste, y sobre mí pusiste tu mano. Examíname, oh Dios, y conoce mi corazón; pruébame y reconoce mis pensamientos, y guíame en el camino eterno.',
    citaLarga: 'Salmo 139:1-5, 23 y 24',
    paso2: 'Deja que Dios te conozca hoy tal como estás, sin arreglar nada antes.',
  }),
  // 8 · Salmo 42: sed de Dios y ánimo
  salmo({
    corto: 'Como el ciervo brama por las corrientes de las aguas, así clama por ti, oh Dios, el alma mía.',
    citaCorta: 'Salmo 42:1',
    medio:
      'Como el ciervo brama por las corrientes de las aguas, así clama por ti, oh Dios, el alma mía. Mi alma tiene sed de Dios, del Dios vivo.',
    citaMedia: 'Salmo 42:1-2',
    largo:
      'Como el ciervo brama por las corrientes de las aguas, así clama por ti, oh Dios, el alma mía. Mi alma tiene sed de Dios, del Dios vivo. ¿Por qué te abates, oh alma mía, y te turbas dentro de mí? Espera en Dios, porque aún he de alabarle, salvación mía y Dios mío.',
    citaLarga: 'Salmo 42:1, 2 y 5',
    paso2: 'Dile a Dios, con tus palabras, de qué tiene sed hoy tu alma.',
  }),
  // 9 · Salmo 62: reposar en Dios
  salmo({
    corto: 'En Dios solamente está callada mi alma; de él viene mi salvación.',
    citaCorta: 'Salmo 62:1',
    medio:
      'En Dios solamente está callada mi alma; de él viene mi salvación. Alma mía, en Dios solamente reposa, porque de él es mi esperanza.',
    citaMedia: 'Salmo 62:1 y 5',
    largo:
      'En Dios solamente está callada mi alma; de él viene mi salvación. Él solamente es mi fuerte y mi salud; es mi refugio, no resbalaré mucho. Alma mía, en Dios solamente reposa, porque de él es mi esperanza. En Dios está mi salvación y mi gloria; en Dios está la roca de mi fortaleza, y mi refugio. Esperad en él en todo tiempo; derramad delante de él vuestro corazón: Dios es nuestro amparo.',
    citaLarga: 'Salmo 62:1, 2 y 5-8',
    paso2: 'Suelta los hombros y deja que tu alma se calle un momento delante de Dios.',
  }),
  // 10 · Salmo 103: bendice, alma mía
  salmo({
    corto: 'Bendice, alma mía, a Jehová, y no olvides ninguno de sus beneficios.',
    citaCorta: 'Salmo 103:2',
    medio:
      'Bendice, alma mía, a Jehová, y no olvides ninguno de sus beneficios. Misericordioso y clemente es Jehová; lento para la ira, y grande en misericordia.',
    citaMedia: 'Salmo 103:2 y 8',
    largo:
      'Bendice, alma mía, a Jehová, y bendigan todas mis entrañas su santo nombre. Bendice, alma mía, a Jehová, y no olvides ninguno de sus beneficios. Él es quien perdona todas tus iniquidades, quien sana todas tus dolencias; quien rescata del hoyo tu vida, quien te corona de favores y misericordias. Misericordioso y clemente es Jehová; lento para la ira, y grande en misericordia. Porque como la altura de los cielos sobre la tierra, engrandeció su misericordia sobre los que le temen.',
    citaLarga: 'Salmo 103:1-4, 8 y 11',
    paso2: 'Nombra tres beneficios de Dios en tu vida que no quieres olvidar.',
  }),
  // 11 · Salmo 100: alegría y gratitud
  salmo({
    corto: 'Porque Jehová es bueno; para siempre es su misericordia.',
    citaCorta: 'Salmo 100:5',
    medio:
      'Cantad alegres a Dios, habitantes de toda la tierra. Servid a Jehová con alegría; venid ante su presencia con regocijo. Reconoced que Jehová es Dios.',
    citaMedia: 'Salmo 100:1-3',
    largo:
      'Cantad alegres a Dios, habitantes de toda la tierra. Servid a Jehová con alegría; venid ante su presencia con regocijo. Reconoced que Jehová es Dios; él nos hizo, y no nosotros a nosotros mismos; pueblo suyo somos, y ovejas de su prado. Entrad por sus puertas con acción de gracias, por sus atrios con alabanza; alabadle, bendecid su nombre. Porque Jehová es bueno; para siempre es su misericordia, y su verdad por todas las generaciones.',
    citaLarga: 'Salmo 100',
    paso2: 'Piensa en algo que hoy te alegra y agradécelo en voz baja.',
  }),
  // 12 · Salmo 63: buscarte de mañana
  salmo({
    corto: 'Dios, Dios mío eres tú; de mañana te buscaré.',
    citaCorta: 'Salmo 63:1',
    medio:
      'Dios, Dios mío eres tú; de mañana te buscaré. Mi alma tiene sed de ti. Porque mejor es tu misericordia que la vida; mis labios te alabarán.',
    citaMedia: 'Salmo 63:1 y 3',
    largo:
      'Dios, Dios mío eres tú; de mañana te buscaré. Mi alma tiene sed de ti, mi carne te desea, en tierra de sequedad y transida sin aguas. Porque mejor es tu misericordia que la vida; mis labios te alabarán. Así te bendeciré en mi vida; en tu nombre alzaré mis manos. Porque has sido mi socorro, y así en la sombra de tus alas me regocijaré. Está mi alma apegada a ti; tu diestra me ha sostenido.',
    citaLarga: 'Salmo 63:1, 3, 4, 7 y 8',
    paso2: 'Ofrécele a Dios este comienzo de día, tal como es.',
  }),
  // 13 · Salmo 16: seguridad y gozo
  salmo({
    corto: 'Guárdame, oh Dios, porque en ti he confiado.',
    citaCorta: 'Salmo 16:1',
    medio:
      'Guárdame, oh Dios, porque en ti he confiado. A Jehová he puesto siempre delante de mí; porque está a mi diestra, no seré conmovido.',
    citaMedia: 'Salmo 16:1 y 8',
    largo:
      'Guárdame, oh Dios, porque en ti he confiado. A Jehová he puesto siempre delante de mí; porque está a mi diestra, no seré conmovido. Por tanto, se alegró mi corazón y se gozó mi gloria; también mi carne reposará segura. Me mostrarás la senda de la vida; en tu presencia hay plenitud de gozo; delicias a tu diestra para siempre.',
    citaLarga: 'Salmo 16:1, 8, 9 y 11',
    paso2: 'Pregúntate dónde puedes poner hoy a Dios «siempre delante» de ti.',
  }),
  // 14 · Salmo 90: contar mis días
  salmo({
    corto: 'Enséñanos de tal modo a contar nuestros días, que traigamos al corazón sabiduría.',
    citaCorta: 'Salmo 90:12',
    medio:
      'Enséñanos de tal modo a contar nuestros días, que traigamos al corazón sabiduría. Sácianos de mañana de tu misericordia, y cantaremos y nos alegraremos todos nuestros días.',
    citaMedia: 'Salmo 90:12 y 14',
    largo:
      'Enséñanos de tal modo a contar nuestros días, que traigamos al corazón sabiduría. Sácianos de mañana de tu misericordia, y cantaremos y nos alegraremos todos nuestros días. Aparezca en tus siervos tu obra, y tu gloria sobre sus hijos.',
    citaLarga: 'Salmo 90:12, 14 y 16',
    paso2: 'Piensa en una sola cosa de hoy que merece tu mejor atención.',
  }),
];

// ───────────────────────── Oración guiada (textos originales) ─────────────────────────

const respira =
  '1. Respira. Inhala despacio y exhala más despacio. Haz tres respiraciones.';

const ORACIONES: TextosDelDia[] = [
  // 1 · Descanso y gratitud
  {
    '15 segundos':
      'Respira hondo. Dios, gracias por este día. Estoy aquí contigo, tal como estoy.',
    '1 minuto':
      'Respira hondo y suelta los hombros.\n\nDios, gracias por este día, aun con todo lo que trae. Te entrego lo que me preocupa y te pido calma para lo que viene. Estoy aquí contigo, tal como estoy.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Llega como estás. Dile a Dios, con tus palabras, cómo vienes hoy: cansado, apurado, tranquilo. No hace falta arreglarlo.\n\n3. Da gracias. Nombra tres cosas de hoy por las que puedes dar gracias, por pequeñas que sean.\n\n4. Entrega. Pon en sus manos lo que te preocupa. Quédate un minuto en silencio.\n\n5. Cierra. «Dios, gracias por estar conmigo hoy. Amén.»`,
  },
  // 2 · Soltar y confiar
  {
    '15 segundos':
      'Señor, hoy no puedo con todo, y tú sí. Confío en ti con lo que no controlo.',
    '1 minuto':
      'Respira hondo.\n\nSeñor, hay cosas de hoy que no puedo resolver. Te las entrego una por una. Dame lo necesario para el siguiente paso, y nada más. Confío en ti con lo que no controlo.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Nombra lo que pesa. Piensa en una o dos cosas de hoy que te preocupan y díselas a Dios con tus palabras.\n\n3. Suelta. Abre las manos, como quien deja algo sobre una mesa. Di: «Señor, esto es tuyo».\n\n4. Pide lo necesario. Pide fuerzas para el siguiente paso, solo el siguiente. Quédate un minuto en silencio.\n\n5. Cierra. «Señor, confío en ti con lo que no controlo. Amén.»`,
  },
  // 3 · Guía para el día
  {
    '15 segundos':
      'Dios, guíame hoy. Que mis pasos, por pequeños que sean, vayan hacia ti.',
    '1 minuto':
      'Respira hondo.\n\nDios, guíame hoy. No necesito ver todo el camino, solo el siguiente paso. Dame atención para lo que importa y paz para lo que no puedo cambiar. Que mis pasos, por pequeños que sean, vayan hacia ti.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Mira tu día. Repasa en tu mente lo que viene hoy: personas, tareas, decisiones.\n\n3. Pide guía. Dile a Dios: «Guíame en esto». Si hay una decisión concreta, nómbrala.\n\n4. Escucha. Quédate un minuto en silencio, sin pedir nada. Si surge una idea tranquila, anótala mentalmente.\n\n5. Cierra. «Dios, que mis pasos, por pequeños que sean, vayan hacia ti. Amén.»`,
  },
  // 4 · Cuando estoy agotado: pedir fuerzas
  {
    '15 segundos':
      'Señor, estoy cansado. Dame hoy las fuerzas justas, solo para lo que toca.',
    '1 minuto':
      'Respira hondo y deja caer los hombros.\n\nSeñor, llego cansado. No traigo energía de sobra, y no hace falta que finja tenerla. Dame fuerzas para lo que toca hoy, y descanso para lo que puede esperar. Tú sostienes lo que yo no alcanzo.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Reconoce el cansancio. Dile a Dios, sin adornos, dónde lo sientes: en el cuerpo, en la mente, en las ganas.\n\n3. Elige lo esencial. Piensa en una sola cosa importante de hoy. Lo demás puede esperar.\n\n4. Pide y recibe. Pide fuerzas para esa cosa. Quédate un minuto en silencio, recibiendo descanso.\n\n5. Cierra. «Señor, tú sostienes lo que yo no alcanzo. Amén.»`,
  },
  // 5 · Ansiedad por lo que viene: un paso a la vez
  {
    '15 segundos':
      'Dios, mi mente corre hacia mañana. Tráeme de vuelta a hoy, donde estás tú.',
    '1 minuto':
      'Respira hondo, despacio.\n\nDios, mi mente corre hacia lo que viene y no puedo controlarlo. Tráeme de vuelta a este momento, donde estás tú. Dame paz para dar el paso de hoy, y solo ese. Lo demás te lo confío.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Nombra la preocupación. Dila en una sola frase, tal como te la dices por dentro.\n\n3. Separa. Pregúntate qué parte depende de ti hoy y qué parte no. Lo que no depende de ti, déjalo en sus manos.\n\n4. Da un solo paso. Elige la acción más pequeña posible para hoy. Quédate un minuto en silencio.\n\n5. Cierra. «Dios, el paso de hoy es suficiente. Amén.»`,
  },
  // 6 · Mi trabajo o estudio de hoy como entrega
  {
    '15 segundos':
      'Señor, que mi trabajo de hoy lo haga con calma y con cuidado. Lo pongo en tus manos.',
    '1 minuto':
      'Respira hondo.\n\nSeñor, hoy tengo trabajo y estudio por delante. Que los haga con calma, con cuidado y con honestidad. Dame claridad cuando me confunda y paciencia con las personas. Lo que haga hoy, lo pongo en tus manos.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Repasa tu día. Piensa en las tareas principales de hoy, una por una.\n\n3. Ofrécelas. Di: «Señor, esto lo hago contigo». No hace falta que te guste, solo ponerlo en sus manos.\n\n4. Piensa en las personas. A quién vas a servir o con quién vas a trabajar hoy. Pide paciencia y buen trato.\n\n5. Cierra. «Que mi trabajo de hoy sea hecho con calma y cuidado. Amén.»`,
  },
  // 7 · Orar por las personas que quiero
  {
    '15 segundos':
      'Dios, cuida hoy a las personas que quiero. Tú las conoces mejor que yo.',
    '1 minuto':
      'Respira hondo.\n\nDios, pienso en una o dos personas que quiero. Cuídalas hoy. Tú sabes lo que necesitan, aunque yo no lo sepa. Dame ojos para ver cuándo puedo acompañarlas, y paz para confiártelas.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Trae a una persona. Imagínala delante de ti y di su nombre en voz baja.\n\n3. Dile a Dios lo que deseas para ella. Salud, paz, un buen día, lo que sientas.\n\n4. Trae a otra persona y repite. Quédate un minuto en silencio, sin dar consejos: solo acompañando.\n\n5. Cierra. «Dios, cuídalas hoy. Y ayúdame a estar cerca de ellas. Amén.»`,
  },
  // 8 · Una relación tensa: pedir paz, sin forzar nada
  {
    '15 segundos':
      'Señor, hay una relación que me pesa. Dame paz y sabiduría, sin forzar nada.',
    '1 minuto':
      'Respira hondo.\n\nSeñor, hay una relación que hoy me pesa. No te pido que lo arregles todo ya. Dame paz en el corazón, sabiduría para saber cuándo hablar y cuándo esperar, y ternura con esa persona y conmigo.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Nombra la tensión. Piensa en esa relación, sin juzgarte ni juzgar. Solo mírala tal como es hoy.\n\n3. Pide paz. Di: «Señor, dame paz con esto». No hace falta resolverlo hoy.\n\n4. Pide sabiduría. Quédate un minuto en silencio. Si surge un paso pequeño y amable, tómalo en cuenta; si no, está bien.\n\n5. Cierra. «Dios, cuida esta relación y cuida mi corazón. Amén.»`,
  },
  // 9 · Notar a Dios en lo cotidiano
  {
    '15 segundos':
      'Dios, ayúdame a notarte hoy en lo pequeño: en una conversación, en un café, en una pausa.',
    '1 minuto':
      'Respira hondo y mira a tu alrededor.\n\nDios, no quiero pasar el día de largo. Ayúdame a notarte en lo pequeño: una conversación, una luz, un café, una pausa. Abre mis ojos y mi atención para ver lo bueno que ya está aquí.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Mira lo que tienes cerca. Elige tres cosas a tu alrededor y obsérvalas con calma.\n\n3. Da gracias por cada una. Por pequeñas que sean, pueden ser un regalo.\n\n4. Pide atención para el día. Quédate un minuto en silencio, atento a lo que no sueles notar.\n\n5. Cierra. «Dios, que hoy te note en lo pequeño. Amén.»`,
  },
  // 10 · Sabiduría para una decisión
  {
    '15 segundos':
      'Señor, dame sabiduría para decidir. Muéstrame el siguiente paso.',
    '1 minuto':
      'Respira hondo.\n\nSeñor, tengo una decisión por delante. Dame claridad para ver con calma, humildad para escuchar y valentía para dar el siguiente paso. No necesito ver todo el camino. Gracias por acompañarme.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Nombra la decisión. Dila en una frase y piensa en las opciones que ves.\n\n3. Pide sabiduría. Di: «Señor, muéstrame lo que no veo». Suelta las ganas de decidir ya.\n\n4. Escucha. Quédate un minuto en silencio. Anota mentalmente cualquier idea tranquila que aparezca.\n\n5. Cierra. «Señor, doy el siguiente paso confiando en ti. Amén.»`,
  },
  // 11 · Mis tropiezos: gracia y volver a empezar
  {
    '15 segundos':
      'Dios, ayer no fue como quería. Hoy empiezo de nuevo contigo, sin cargar lo de ayer.',
    '1 minuto':
      'Respira hondo.\n\nDios, hay cosas de ayer que no salieron como quería. Te las entrego. Tu gracia me alcanza para empezar de nuevo hoy, sin cargar lo que ya pasó. Ayúdame a dar un paso pequeño y bueno.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Mira lo de ayer con calma. Nombra lo que no salió como querías, sin reproches.\n\n3. Entrega. Pon eso en sus manos y escucha en tu interior: «Empieza de nuevo».\n\n4. Elige un paso pequeño. Algo bueno y posible para hoy. Quédate un minuto en silencio.\n\n5. Cierra. «Dios, tu gracia me alcanza para empezar hoy. Amén.»`,
  },
  // 12 · Cuando todo va lento: paciencia y esperanza
  {
    '15 segundos':
      'Señor, las cosas van más lento de lo que espero. Dame paciencia y esperanza.',
    '1 minuto':
      'Respira hondo.\n\nSeñor, algunas cosas avanzan más lento de lo que esperaba. Enséñame a esperar sin desanimarme. Ayúdame a confiar en que, aunque no lo vea, tú estás obrando. Dame paciencia para hoy.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Nombra lo que esperas. Dile a Dios qué cosa sientes que tarda.\n\n3. Reconoce lo que sí avanzó. Piensa en algo que ya cambió, aunque sea poco.\n\n4. Pide paciencia y esperanza. Quédate un minuto en silencio, descansando, sin apurar nada.\n\n5. Cierra. «Señor, espero en ti con calma. Amén.»`,
  },
  // 13 · Celebrar lo que sí salió bien
  {
    '15 segundos':
      'Dios, gracias por lo que salió bien esta semana, aunque haya sido poco.',
    '1 minuto':
      'Respira hondo y sonríe, si puedes.\n\nDios, gracias por lo que salió bien, aunque sea pequeño: una conversación buena, una tarea terminada, un momento de calma. Ayúdame a celebrarlo y a no pasarlo por alto.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Recuerda tres cosas que salieron bien. Pueden ser tan pequeñas como un buen café.\n\n3. Dale las gracias a Dios por cada una, con tus palabras.\n\n4. Celebra. Quédate un minuto en silencio, disfrutando de lo bueno sin apurarte a lo siguiente.\n\n5. Cierra. «Dios, gracias por lo bueno de mi vida. Amén.»`,
  },
  // 14 · Entregar el día antes de dormir
  {
    '15 segundos':
      'Dios, te entrego este día tal como fue. Descanso en ti.',
    '1 minuto':
      'Respira hondo y suelta el cuerpo.\n\nDios, te entrego este día tal como fue: lo bueno, lo difícil y lo que quedó a medias. Lo que no pude hacer, lo dejo en tus manos. Cuida mi descanso y despiértame mañana con esperanza.\n\nAmén.',
    '5 minutos': `${respira}\n\n2. Repasa tu día. Recorre en tu mente lo que pasó, de la mañana a la noche, sin juzgar.\n\n3. Da gracias por algo del día, aunque sea pequeño.\n\n4. Entrega lo pendiente. Pon en sus manos lo que quedó sin resolver. Quédate un minuto en silencio.\n\n5. Cierra. «Dios, te entrego este día. Descanso en ti. Amén.»`,
  },
];

export const BANCO_DE_MUESTRA: BancoDeContenido = {
  'Oración guiada': ORACIONES,
  'Lectura de un Salmo': SALMOS,
};
