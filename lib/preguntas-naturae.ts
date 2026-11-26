/**
 * Banco pedagógico modular del Planeta Naturae (Bosque Cósmico — Nivel 1).
 * Público objetivo: niños de 10 a 12 años (5.º y 6.º de primaria — Estado Aragua).
 *
 * Estructura única consolidada para Nivel 1 (id 10):
 *  - 16 preguntas de texto variadas (biología, ecosistemas de Aragua, seres vivos, flora y fauna).
 *  - 6 retos auditivos reales de fauna:
 *      • 3 de Fauna del Estado Aragua (turpial.mp3, araguato.mp3, guacamaya.mp3)
 *      • 3 de Fauna General (buho.wav, rana.wav, lobo.wav)
 *  Total: 22 preguntas únicas (más que las 20 casillas del tablero).
 */

export type TipoPreguntaNaturae = 'texto' | 'audio_animal';
export type CategoriaFauna = 'aragua' | 'general';

export interface PreguntaCienciasNaturae {
  id?: string | number;
  tipo?: TipoPreguntaNaturae;
  pregunta: string;
  tema: string;
  opciones: string[];
  correcta: number;
  pista: string;
  explicacionBreve?: string;
  /** Metadatos exclusivos para retos de escucha animal (RF-06). */
  categoriaFauna?: CategoriaFauna;
  audioSrc?: string;
  animalNombre?: string;
  nombreCientifico?: string;
  habitat?: string;
  /** Descripción acústica de accesibilidad / respaldo. */
  descripcionSonido?: string;
  /** Ruta local preparada para futuras imágenes del animal (RF-06 audio+imagen). */
  imagenSrc?: string;
}

/* ────────────────────── NIVEL 1 (ID 10) · PREGUNTAS DE TEXTO (16) ────────────────────── */

export const PREGUNTAS_TEXTO_NIVEL_10: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-10-txt-01',
    tipo: 'texto',
    pregunta: '¿Cuál es la unidad más pequeña que forma a todos los seres vivos?',
    tema: 'Célula Viva',
    opciones: ['La célula', 'El átomo de hierro', 'El cristal de sal', 'La molécula de aire'],
    correcta: 0,
    pista: 'Todos los animales y plantas están hechos de millones de estas unidades microscópicas.',
    explicacionBreve:
      'La célula es la unidad estructural y funcional básica de todo ser vivo, capaz de nutrirse, relacionarse y reproducirse.',
  },
  {
    id: 'nat-10-txt-02',
    tipo: 'texto',
    pregunta: '¿Qué reino agrupa a los hongos, setas y levaduras?',
    tema: 'Reinos de la Naturaleza',
    opciones: ['Reino Vegetal', 'Reino Fungi', 'Reino Monera', 'Reino Protista'],
    correcta: 1,
    pista: 'Su nombre proviene del latín para referirse a los hongos.',
    explicacionBreve:
      'El Reino Fungi incluye a los hongos; a diferencia de las plantas, no hacen fotosíntesis y obtienen nutrientes descomponiendo materia orgánica.',
  },
  {
    id: 'nat-10-txt-03',
    tipo: 'texto',
    pregunta: '¿Qué organelo exclusivo de las plantas realiza la fotosíntesis?',
    tema: 'Biología Vegetal',
    opciones: ['La mitocondria', 'El cloroplasto', 'El ribosoma', 'La vacuola digestiva'],
    correcta: 1,
    pista: 'Contiene clorofila, el pigmento verde que capta la luz solar.',
    explicacionBreve:
      'El cloroplasto transforma la luz del Sol, el agua y el dióxido de carbono en alimento para la planta.',
  },
  {
    id: 'nat-10-txt-04',
    tipo: 'texto',
    pregunta: '¿Qué gas liberan las plantas al ambiente durante la fotosíntesis?',
    tema: 'Respiración y Vida',
    opciones: ['Dióxido de carbono', 'Oxígeno', 'Nitrógeno líquido', 'Metano'],
    correcta: 1,
    pista: 'Es el gas indispensable que respiramos todos los seres humanos.',
    explicacionBreve:
      'Al fabricar su alimento con la luz solar, las plantas liberan oxígeno, renovando el aire que respiran animales y personas.',
  },
  {
    id: 'nat-10-txt-05',
    tipo: 'texto',
    pregunta: '¿Cómo se clasifican los animales que tienen columna vertebral?',
    tema: 'Reino Animal',
    opciones: ['Invertebrados', 'Vertebrados', 'Anélidos', 'Artrópodos'],
    correcta: 1,
    pista: 'Incluye peces, anfibios, reptiles, aves y mamíferos.',
    explicacionBreve:
      'Los vertebrados poseen un esqueleto interno con columna vertebral que protege la médula espinal y da soporte al cuerpo.',
  },
  {
    id: 'nat-10-txt-06',
    tipo: 'texto',
    pregunta: '¿Qué parte de la planta absorbe el agua y las sales minerales del suelo?',
    tema: 'Anatomía Vegetal',
    opciones: ['Los pétalos', 'La raíz', 'El polen', 'La corteza superior'],
    correcta: 1,
    pista: 'Crece bajo la tierra y también sirve para sujetar firmemente a la planta.',
    explicacionBreve:
      'Las raíces fijan la planta al suelo y absorben agua con minerales que luego suben por el tallo hasta las hojas.',
  },
  {
    id: 'nat-10-txt-07',
    tipo: 'texto',
    pregunta: '¿Cuál es el parque nacional más famoso del Estado Aragua por sus selvas nubladas y gran variedad de aves?',
    tema: 'Ecosistemas de Aragua',
    opciones: [
      'Parque Nacional Henri Pittier',
      'Parque Nacional Médanos de Coro',
      'Parque Nacional Canaima',
      'Parque Nacional Sierra Nevada',
    ],
    correcta: 0,
    pista: 'Fue el primer parque nacional creado en Venezuela y conecta la montaña con las costas de Aragua.',
    explicacionBreve:
      'El Parque Nacional Henri Pittier protege selvas nubladas y costas en Aragua y Carabobo, siendo hogar de cientos de especies de aves y mamíferos.',
  },
  {
    id: 'nat-10-txt-08',
    tipo: 'texto',
    pregunta: '¿Qué proceso permite a una oruga transformarse en una mariposa adulta?',
    tema: 'Ciclos de Vida',
    opciones: ['Germinación', 'Metamorfosis', 'Evaporación', 'Polinización'],
    correcta: 1,
    pista: 'Significa "cambio de forma" y también ocurre cuando un renacuajo se convierte en rana.',
    explicacionBreve:
      'Durante la metamorfosis, ciertos insectos y anfibios atraviesan etapas distintas hasta alcanzar su forma adulta.',
  },
  {
    id: 'nat-10-txt-09',
    tipo: 'texto',
    pregunta: '¿Cómo se llaman los animales que se alimentan únicamente de plantas y frutos?',
    tema: 'Nutrición Animal',
    opciones: ['Carnívoros', 'Herbívoros', 'Carroñeros', 'Insectívoros'],
    correcta: 1,
    pista: 'Ejemplos son la danta, el venado y el chigüire.',
    explicacionBreve:
      'Los herbívoros consumen hojas, frutos, semillas o pastos, y cumplen un rol clave como consumidores primarios del ecosistema.',
  },
  {
    id: 'nat-10-txt-10',
    tipo: 'texto',
    pregunta: '¿Qué función cumplen las bacterias y hongos descomponedores en el bosque?',
    tema: 'Equilibrio del Bosque',
    opciones: [
      'Reciclan restos orgánicos y devuelven nutrientes al suelo',
      'Producen rayos solares para los árboles',
      'Congelan el agua de los ríos',
      'Impiden que crezcan semillas',
    ],
    correcta: 0,
    pista: 'Sin ellos, las hojas secas y troncos caídos nunca volverían a enriquecer la tierra.',
    explicacionBreve:
      'Los descomponedores transforman hojas caídas y restos de seres vivos en nutrientes minerales que las nuevas plantas aprovechan.',
  },
  {
    id: 'nat-10-txt-11',
    tipo: 'texto',
    pregunta: '¿A qué grupo de vertebrados pertenecen las ranas y los sapos?',
    tema: 'Clasificación Animal',
    opciones: ['Reptiles', 'Anfibios', 'Mamíferos', 'Peces'],
    correcta: 1,
    pista: 'Pueden vivir tanto en el agua como en la tierra húmeda y tienen la piel desnuda.',
    explicacionBreve:
      'Los anfibios nacen en el agua con branquias y al crecer desarrollan pulmones y respiran también a través de su piel húmeda.',
  },
  {
    id: 'nat-10-txt-12',
    tipo: 'texto',
    pregunta: '¿Cuál es la principal diferencia entre un organismo unicelular y uno pluricelular?',
    tema: 'Seres Vivos',
    opciones: [
      'El unicelular tiene una sola célula y el pluricelular tiene muchas células',
      'El unicelular solo vive en volcanes',
      'El pluricelular no necesita agua para vivir',
      'El unicelular siempre tiene alas',
    ],
    correcta: 0,
    pista: 'Fíjate en los prefijos: "uni" significa uno y "pluri" significa muchos.',
    explicacionBreve:
      'Las bacterias son unicelulares (una sola célula), mientras que los animales, las plantas y nosotros somos pluricelulares.',
  },
  {
    id: 'nat-10-txt-13',
    tipo: 'texto',
    pregunta: '¿Qué nombre recibe el árbol emblemático de Venezuela famoso por sus flores amarillas brillantes?',
    tema: 'Flora Venezolana',
    opciones: ['El Araguaney', 'El Pino nórdico', 'El Roble europeo', 'El Baobab africano'],
    correcta: 0,
    pista: 'Es el Árbol Nacional de Venezuela y florece de color amarillo intenso tras las primeras lluvias.',
    explicacionBreve:
      'El Araguaney (Handroanthus chrysanthus) es el Árbol Nacional de Venezuela y embellece parques, cerros y avenidas de Aragua cada año.',
  },
  {
    id: 'nat-10-txt-14',
    tipo: 'texto',
    pregunta: '¿Cómo se reproducen la mayoría de las aves, reptiles y peces?',
    tema: 'Reproducción Animal',
    opciones: [
      'Mediante huevos (ovíparos)',
      'Por semillas en la tierra',
      'Dividiéndose en dos como bacterias',
      'Por esporas como los helechos',
    ],
    correcta: 0,
    pista: 'Sus crías se desarrollan dentro de una cáscara o membrana antes de nacer.',
    explicacionBreve:
      'Los animales ovíparos ponen huevos donde el embrión se nutre y protege hasta el momento de la eclosión.',
  },
  {
    id: 'nat-10-txt-15',
    tipo: 'texto',
    pregunta: '¿Qué parte de la flor contiene el polen necesario para la reproducción de la planta?',
    tema: 'Biología Vegetal',
    opciones: ['Los estambres', 'Las espinas', 'Las raíces aéreas', 'La corteza'],
    correcta: 0,
    pista: 'Son pequeños filamentos con polvillo amarillo en el centro de la flor.',
    explicacionBreve:
      'Los estambres producen el polen, que es transportado por el viento o insectos polinizadores para formar semillas y frutos.',
  },
  {
    id: 'nat-10-txt-16',
    tipo: 'texto',
    pregunta: '¿Cuál de estos animales es un invertebrado porque no tiene huesos ni columna vertebral?',
    tema: 'Reino Animal',
    opciones: ['La mariposa', 'La iguana', 'El turpial', 'La tortuga'],
    correcta: 0,
    pista: 'Es un insecto con seis patas y alas cubiertas de escamas diminutas.',
    explicacionBreve:
      'Los insectos como la mariposa pertenecen al grupo de los artrópodos invertebrados, con un exoesqueleto ligero en lugar de columna vertebral.',
  },
];

/* ───────────── NIVEL 1 (ID 10) · ESCUCHA: FAUNA DEL ESTADO ARAGUA (3) ───────────── */

export const PREGUNTAS_FAUNA_ARAGUA_NIVEL_10: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-10-aud-aragua-01',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha atentamente el canto del bosque aragüeño. ¿Qué ave nacional de Venezuela estás oyendo?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Turpial venezolano', 'Águila harpía', 'Pingüino emperador', 'Búho nival'],
    correcta: 0,
    pista: 'Tiene plumaje amarillo intenso con negro y su canto melodioso se escucha en parques y bosques secos de Aragua.',
    explicacionBreve:
      'El turpial venezolano (Icterus icterus) es el Ave Nacional de Venezuela y habita zonas cálidas y boscosas del Estado Aragua.',
    audioSrc: '/audio/fauna/aragua/turpial.mp3',
    imagenSrc: '/images/fauna/aragua/turpial.jpg',
    animalNombre: 'Turpial venezolano',
    nombreCientifico: 'Icterus icterus',
    habitat: 'Bosques secos, valles y parques del Estado Aragua',
    descripcionSonido: 'Canto claro, silbado y rítmico con notas agudas repetidas.',
  },
  {
    id: 'nat-10-aud-aragua-02',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha este sonido profundo que retumba entre los árboles del Parque Henri Pittier. ¿Qué animal de Aragua es?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Cunaguaro', 'Mono Araguato', 'Colibrí esmeralda', 'Morrocoy sabanero'],
    correcta: 1,
    pista: 'Es un primate de pelaje rojizo famoso por sus potentes aullidos al amanecer para comunicarse con su manada.',
    explicacionBreve:
      'El mono araguato (Alouatta seniculus) posee un hueso hioides especial en la garganta que amplifica su aullido a kilómetros de distancia en la selva nublada.',
    audioSrc: '/audio/fauna/aragua/araguato.mp3',
    imagenSrc: '/images/fauna/aragua/araguato.jpg',
    animalNombre: 'Mono Araguato',
    nombreCientifico: 'Alouatta seniculus',
    habitat: 'Selvas nubladas del Parque Nacional Henri Pittier (Aragua)',
    descripcionSonido: 'Aullido grave, ronco y prolongado que resuena entre las copas de los árboles.',
  },
  {
    id: 'nat-10-aud-aragua-03',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha el llamado fuerte que cruza el cielo del valle de Aragua. ¿Qué ave colorida produce este sonido?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Guacamaya azul y amarilla', 'Lechuza común', 'Pelícano pardo', 'Flamenco rosado'],
    correcta: 0,
    pista: 'Vuela en pareja o en grupos ruidosos y luce plumas brillantes de color azul, amarillo y verde.',
    explicacionBreve:
      'La guacamaya azul y amarilla (Ara ararauna) utiliza graznidos potentes para mantenerse en contacto con su pareja mientras vuela sobre los árboles.',
    audioSrc: '/audio/fauna/aragua/guacamaya.mp3',
    imagenSrc: '/images/fauna/aragua/guacamaya.jpg',
    animalNombre: 'Guacamaya azul y amarilla',
    nombreCientifico: 'Ara ararauna',
    habitat: 'Valles arbolados y bosques del centro de Venezuela',
    descripcionSonido: 'Graznido enérgico, agudo y repetitivo típico de los loros grandes en vuelo.',
  },
];

/* ─────────────── NIVEL 1 (ID 10) · ESCUCHA: FAUNA GENERAL (3) ─────────────── */

export const PREGUNTAS_FAUNA_GENERAL_NIVEL_10: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-10-aud-gen-01',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha este sonido nocturno del bosque. ¿Qué animal lo produce?',
    tema: 'Fauna General · Escucha',
    opciones: ['Búho', 'Delfín', 'Caballo', 'Cocodrilo'],
    correcta: 0,
    pista: 'Es un ave rapaz nocturna con grandes ojos y vuelo silencioso.',
    explicacionBreve:
      'El búho ulula durante la noche para marcar su territorio y comunicarse con otros individuos de su especie.',
    audioSrc: '/audio/fauna/general/buho.wav',
    imagenSrc: '/images/fauna/general/buho.jpg',
    animalNombre: 'Búho',
    nombreCientifico: 'Strigiformes',
    habitat: 'Bosques templados y tropicales alrededor del mundo',
    descripcionSonido: 'Ulular suave y grave ("uh-uhh") en el silencio nocturno.',
  },
  {
    id: 'nat-10-aud-gen-02',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha el sonido que proviene de la orilla del río. ¿Qué animal estás identificando?',
    tema: 'Fauna General · Escucha',
    opciones: ['Águila', 'Rana', 'Tigre', 'Jirafa'],
    correcta: 1,
    pista: 'Es un anfibio que salta con sus patas traseras y croa cerca de charcas y lagunas.',
    explicacionBreve:
      'Las ranas inflan su saco vocal para croar, un canto que usan especialmente en noches húmedas o lluviosas.',
    audioSrc: '/audio/fauna/general/rana.wav',
    imagenSrc: '/images/fauna/general/rana.jpg',
    animalNombre: 'Rana',
    nombreCientifico: 'Anura',
    habitat: 'Ríos, lagunas y zonas húmedas',
    descripcionSonido: 'Croar rítmico y vibrante cerca del agua.',
  },
  {
    id: 'nat-10-aud-gen-03',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha este llamado largo bajo las estrellas. ¿A qué animal pertenece?',
    tema: 'Fauna General · Escucha',
    opciones: ['Elefante', 'Gaviota', 'Lobo', 'Tortuga'],
    correcta: 2,
    pista: 'Es un mamífero carnívoro emparentado con el perro que vive y caza en manada.',
    explicacionBreve:
      'Los lobos aúllan para reunir a su manada, coordinar recorridos y avisar a otros grupos sobre su territorio.',
    audioSrc: '/audio/fauna/general/lobo.wav',
    imagenSrc: '/images/fauna/general/lobo.jpg',
    animalNombre: 'Lobo',
    nombreCientifico: 'Canis lupus',
    habitat: 'Bosques fríos, montañas y tundras',
    descripcionSonido: 'Aullido largo, agudo y sostenido que se eleva y desciende.',
  },
];

export const PREGUNTAS_NATURAE_POR_NIVEL: Record<number, PreguntaCienciasNaturae[]> = {
  10: [
    ...PREGUNTAS_TEXTO_NIVEL_10,
    ...PREGUNTAS_FAUNA_ARAGUA_NIVEL_10,
    ...PREGUNTAS_FAUNA_GENERAL_NIVEL_10,
  ],
};

/** Algoritmo Fisher-Yates para barajar preguntas sin mutar el banco original. */
export function barajarPreguntasNaturae<T>(lista: T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * Construye una cola equilibrada para el Nivel 1 de Naturae:
 * intercala preguntas de texto con retos de escucha (alternando Fauna de Aragua y Fauna General)
 * para garantizar variedad durante todo el recorrido de 20 casillas.
 */
export function construirColaNivelNaturae(levelId: number): {
  texto: PreguntaCienciasNaturae[];
  audio: PreguntaCienciasNaturae[];
  combinada: PreguntaCienciasNaturae[];
} {
  const base = PREGUNTAS_NATURAE_POR_NIVEL[levelId] || PREGUNTAS_NATURAE_POR_NIVEL[10];
  const texto = barajarPreguntasNaturae(base.filter((p) => p.tipo !== 'audio_animal'));
  const aragua = barajarPreguntasNaturae(
    base.filter((p) => p.tipo === 'audio_animal' && p.categoriaFauna === 'aragua'),
  );
  const general = barajarPreguntasNaturae(
    base.filter((p) => p.tipo === 'audio_animal' && p.categoriaFauna === 'general'),
  );

  // Alterna Aragua -> General -> Aragua -> General para balancear ambas categorías
  const audio: PreguntaCienciasNaturae[] = [];
  const maxAud = Math.max(aragua.length, general.length);
  for (let i = 0; i < maxAud; i++) {
    if (aragua[i]) audio.push(aragua[i]);
    if (general[i]) audio.push(general[i]);
  }

  // Intercala 2 preguntas de texto y 1 de escucha de forma ordenada
  const combinada: PreguntaCienciasNaturae[] = [];
  let ti = 0;
  let ai = 0;
  while (ti < texto.length || ai < audio.length) {
    if (ti < texto.length) combinada.push(texto[ti++]);
    if (ti < texto.length) combinada.push(texto[ti++]);
    if (ai < audio.length) combinada.push(audio[ai++]);
  }

  return { texto, audio, combinada };
}
