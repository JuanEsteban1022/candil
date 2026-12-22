// CONTENIDO DE MUESTRA de HU-002 (b): 3 días × 3 niveles × 2 disciplinas.
// Solo sirve para construir y probar la pantalla. El contenido real (66 días) lo reemplaza
// implementando la misma función `ContenidoDelDia`, sin tocar la pantalla (spec R15 y R16).
//
// - Salmos: Reina-Valera 1909 (dominio público), con ortografía actual. Las citas están
//   pendientes de verificar contra una edición impresa antes de publicar la app.
// - Oraciones guiadas: textos originales. Tono de gracia: sin culpa ni exigencias.
// - Pasado el día 3 la muestra se repite en ciclo (el día 4 usa el texto del día 1).

import type { ContenidoDelDia } from '../dominio/contenido';
import type { Disciplina } from '../dominio/configurar-habito';
import type { Nivel } from '../dominio/dias-cumplidos';

type TextosDelDia = Record<Nivel, string>;

const SALMO_23_1_3 =
  'Jehová es mi pastor; nada me faltará. En lugares de delicados pastos me hará yacer; junto a aguas de reposo me pastoreará. Confortará mi alma; me guiará por sendas de justicia por amor de su nombre.';
const SALMO_23_4_6 =
  'Aunque ande en valle de sombra de muerte, no temeré mal alguno, porque tú estarás conmigo; tu vara y tu cayado me infundirán aliento. Aderezarás mesa delante de mí en presencia de mis angustiadores; ungiste mi cabeza con aceite; mi copa está rebosando. Ciertamente el bien y la misericordia me seguirán todos los días de mi vida, y en la casa de Jehová moraré por largos días.';

const SALMO_121_1_2 =
  'Alzaré mis ojos a los montes, de donde vendrá mi socorro. Mi socorro viene de Jehová, que hizo los cielos y la tierra.';
const SALMO_121_3_4 =
  'No dará tu pie al resbaladero; ni se dormirá el que te guarda. He aquí, no se adormecerá ni dormirá el que guarda a Israel.';
const SALMO_121_5_8 =
  'Jehová es tu guardador; Jehová es tu sombra a tu mano derecha. El sol no te fatigará de día, ni la luna de noche. Jehová te guardará de todo mal; él guardará tu alma. Jehová guardará tu salida y tu entrada desde ahora y para siempre.';

const SALMO_46_1 =
  'Dios es nuestro amparo y fortaleza, pronto auxilio en las tribulaciones.';
const SALMO_46_10 = 'Estad quietos, y conoced que yo soy Dios.';
const SALMO_46_11 =
  'Jehová de los ejércitos es con nosotros; nuestro refugio es el Dios de Jacob.';

const SALMOS: TextosDelDia[] = [
  {
    '15 segundos': `Jehová es mi pastor; nada me faltará.\n\nSalmo 23:1`,
    '1 minuto': `${SALMO_23_1_3}\n\nSalmo 23:1-3\n\nLee despacio y quédate con la frase que más te hable hoy.`,
    '5 minutos': `${SALMO_23_1_3} ${SALMO_23_4_6}\n\nSalmo 23\n\nPara quedarte en él:\n1. Lee otra vez, más despacio, y detente donde algo te llame la atención.\n2. Pregúntate en qué necesitas hoy que Dios te guíe o te dé reposo.\n3. Quédate un minuto en silencio con esa frase.\n4. Termina con una palabra de gracias, por pequeña que sea.`,
  },
  {
    '15 segundos': `${SALMO_121_1_2}\n\nSalmo 121:1-2`,
    '1 minuto': `${SALMO_121_1_2} ${SALMO_121_3_4}\n\nSalmo 121:1-4\n\nLee despacio y quédate con la frase que más te hable hoy.`,
    '5 minutos': `${SALMO_121_1_2} ${SALMO_121_3_4} ${SALMO_121_5_8}\n\nSalmo 121\n\nPara quedarte en él:\n1. Lee otra vez, más despacio, y detente donde algo te llame la atención.\n2. Piensa en algo de hoy para lo que necesitas ayuda y ponlo en sus manos.\n3. Quédate un minuto en silencio con esa frase.\n4. Termina con una palabra de gracias, por pequeña que sea.`,
  },
  {
    '15 segundos': `${SALMO_46_1}\n\nSalmo 46:1`,
    '1 minuto': `${SALMO_46_1}\n\n${SALMO_46_10}\n\nSalmo 46:1 y 10\n\nLee despacio y quédate con la frase que más te hable hoy.`,
    '5 minutos': `${SALMO_46_1}\n\n${SALMO_46_10}\n\n${SALMO_46_11}\n\nSalmo 46:1, 10 y 11\n\nPara quedarte en él:\n1. Lee otra vez, más despacio, y detente donde algo te llame la atención.\n2. Respira hondo tres veces y deja que el ritmo del día baje un poco.\n3. Quédate un minuto en silencio con «Estad quietos».\n4. Termina con una palabra de gracias, por pequeña que sea.`,
  },
];

const ORACIONES: TextosDelDia[] = [
  {
    '15 segundos': `Respira hondo. Dios, gracias por este día. Estoy aquí contigo, tal como estoy.`,
    '1 minuto': `Respira hondo y suelta los hombros.\n\nDios, gracias por este día, aun con todo lo que trae. Te entrego lo que me preocupa y te pido calma para lo que viene. Estoy aquí contigo, tal como estoy.\n\nAmén.`,
    '5 minutos': `1. Respira. Inhala despacio y exhala más despacio. Haz tres respiraciones.\n\n2. Llega como estás. Dile a Dios, con tus palabras, cómo vienes hoy: cansado, apurado, tranquilo. No hace falta arreglarlo.\n\n3. Da gracias. Nombra tres cosas de hoy por las que puedes dar gracias, por pequeñas que sean.\n\n4. Entrega. Pon en sus manos lo que te preocupa. Quédate un minuto en silencio.\n\n5. Cierra. «Dios, gracias por estar conmigo hoy. Amén.»`,
  },
  {
    '15 segundos': `Señor, hoy no puedo con todo, y tú sí. Confío en ti con lo que no controlo.`,
    '1 minuto': `Respira hondo.\n\nSeñor, hay cosas de hoy que no puedo resolver. Te las entrego una por una. Dame lo necesario para el siguiente paso, y nada más. Confío en ti con lo que no controlo.\n\nAmén.`,
    '5 minutos': `1. Respira. Inhala despacio y exhala más despacio. Haz tres respiraciones.\n\n2. Nombra lo que pesa. Piensa en una o dos cosas de hoy que te preocupan y díselas a Dios con tus palabras.\n\n3. Suelta. Abre las manos, como quien deja algo sobre una mesa. Di: «Señor, esto es tuyo».\n\n4. Pide lo necesario. Pide fuerzas para el siguiente paso, solo el siguiente. Quédate un minuto en silencio.\n\n5. Cierra. «Señor, confío en ti con lo que no controlo. Amén.»`,
  },
  {
    '15 segundos': `Dios, guíame hoy. Que mis pasos, por pequeños que sean, vayan hacia ti.`,
    '1 minuto': `Respira hondo.\n\nDios, guíame hoy. No necesito ver todo el camino, solo el siguiente paso. Dame atención para lo que importa y paz para lo que no puedo cambiar. Que mis pasos, por pequeños que sean, vayan hacia ti.\n\nAmén.`,
    '5 minutos': `1. Respira. Inhala despacio y exhala más despacio. Haz tres respiraciones.\n\n2. Mira tu día. Repasa en tu mente lo que viene hoy: personas, tareas, decisiones.\n\n3. Pide guía. Dile a Dios: «Guíame en esto». Si hay una decisión concreta, nómbrala.\n\n4. Escucha. Quédate un minuto en silencio, sin pedir nada. Si surge una idea tranquila, anótala mentalmente.\n\n5. Cierra. «Dios, que mis pasos, por pequeños que sean, vayan hacia ti. Amén.»`,
  },
];

const CONTENIDO: Record<Disciplina, TextosDelDia[]> = {
  'Oración guiada': ORACIONES,
  'Lectura de un Salmo': SALMOS,
};

export const contenidoDelDia: ContenidoDelDia = (
  disciplina,
  nivel,
  diaDelCiclo,
) => {
  const dias = CONTENIDO[disciplina];
  const indice = (diaDelCiclo - 1) % dias.length;
  return { texto: dias[indice][nivel] };
};
