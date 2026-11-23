/**
 * Banco pedagógico modular del Planeta Naturae (Bosque Cósmico).
 * Público objetivo: niños de 10 a 12 años (5.º y 6.º de primaria — Estado Aragua).
 *
 * Escalado por niveles:
 *  - Nivel 10 (Nivel 1 · Primeros pasos): AMPLIADO (12 preguntas de texto + 6 retos auditivos:
 *    3 de Fauna del Estado Aragua y 3 de Fauna General).
 *  - Nivel 11 (Nivel 2 · En camino): Base migrada lista para ampliar en la siguiente iteración.
 *  - Nivel 12 (Nivel 3 · Desafío final): Base migrada lista para ampliar posteriormente.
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
  /** Descripción acústica de accesibilidad / respaldo si aún no existe el archivo .mp3. */
  descripcionSonido?: string;
  /** Ruta local preparada para futuras imágenes del animal (RF-06 audio+imagen). */
  imagenSrc?: string;
}

/* ────────────────────── NIVEL 10 · PREGUNTAS DE TEXTO (12) ────────────────────── */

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
];

/* ───────────── NIVEL 10 · ESCUCHA: FAUNA DEL ESTADO ARAGUA (3) ───────────── */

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

/* ─────────────── NIVEL 10 · ESCUCHA: FAUNA GENERAL (3) ─────────────── */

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
    audioSrc: '/audio/fauna/general/buho.mp3',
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
    audioSrc: '/audio/fauna/general/rana.mp3',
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
    audioSrc: '/audio/fauna/general/lobo.mp3',
    imagenSrc: '/images/fauna/general/lobo.jpg',
    animalNombre: 'Lobo',
    nombreCientifico: 'Canis lupus',
    habitat: 'Bosques fríos, montañas y tundras',
    descripcionSonido: 'Aullido largo, agudo y sostenido que se eleva y desciende.',
  },
];

/* ────────── NIVELES 11 Y 12 (BASE MIGRADA PARA ESCALAR 1 A 1) ────────── */

export const PREGUNTAS_NIVEL_11_BASE: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-11-txt-01',
    tipo: 'texto',
    pregunta: 'En un ecosistema, ¿qué organismos fabrican su propio alimento usando la luz solar?',
    tema: 'Cadenas Tróficas',
    opciones: ['Los descomponedores', 'Los productores', 'Los carnívoros', 'Los carroñeros'],
    correcta: 1,
    pista: 'Son las plantas y algas verdes en la base de la cadena alimenticia.',
    explicacionBreve:
      'Los productores captan energía solar y la convierten en energía química que sostiene al resto de la cadena trófica.',
  },
  {
    id: 'nat-11-txt-02',
    tipo: 'texto',
    pregunta: '¿Qué nombre recibe el cambio de agua líquida a vapor por el calor del Sol?',
    tema: 'Ciclo del Agua',
    opciones: ['Condensación', 'Precipitación', 'Evaporación', 'Filtración'],
    correcta: 2,
    pista: 'Ocurre cuando el Sol calienta océanos, ríos y lagos.',
    explicacionBreve:
      'La evaporación eleva el agua en forma de vapor hacia la atmósfera, donde luego se condensa para formar nubes.',
  },
  {
    id: 'nat-11-txt-03',
    tipo: 'texto',
    pregunta: '¿Cuál es el órgano encargado de bombear la sangre por todo el cuerpo humano?',
    tema: 'Cuerpo Humano',
    opciones: ['El pulmón', 'El corazón', 'El estómago', 'El hígado'],
    correcta: 1,
    pista: 'Late rítmicamente en el centro-izquierda de nuestro pecho.',
    explicacionBreve:
      'El corazón impulsa la sangre con oxígeno y nutrientes a través de arterias y venas hacia cada célula.',
  },
  {
    id: 'nat-11-txt-04',
    tipo: 'texto',
    pregunta: '¿Qué insectos ayudan principalmente a polinizar las flores para que den frutos?',
    tema: 'Polinización',
    opciones: ['Las abejas y mariposas', 'Las lombrices de tierra', 'Las hormigas cortadoras', 'Los escorpiones'],
    correcta: 0,
    pista: 'Buscan néctar de flor en flor y transportan polen en sus patitas.',
    explicacionBreve:
      'Al llevar polen de una flor a otra, abejas y mariposas permiten la fecundación vegetal y la formación de frutos y semillas.',
  },
];

export const PREGUNTAS_NIVEL_12_BASE: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-12-txt-01',
    tipo: 'texto',
    pregunta: '¿Cuál es el planeta más cercano al Sol en nuestro Sistema Solar?',
    tema: 'Sistema Solar',
    opciones: ['Venus', 'Mercurio', 'Marte', 'Tierra'],
    correcta: 1,
    pista: 'Es el planeta rocoso más pequeño y veloz alrededor del Sol.',
    explicacionBreve:
      'Mercurio completa una vuelta alrededor del Sol en solo 88 días terrestres por ser el planeta más próximo a nuestra estrella.',
  },
  {
    id: 'nat-12-txt-02',
    tipo: 'texto',
    pregunta: '¿Qué movimiento de la Tierra dura 24 horas y produce el día y la noche?',
    tema: 'Movimientos Terrestres',
    opciones: ['Traslación', 'Rotación', 'Precesión', 'Órbita elíptica'],
    correcta: 1,
    pista: 'La Tierra gira sobre su propio eje como un trompo.',
    explicacionBreve:
      'La rotación terrestre expone cada mitad del planeta al Sol de forma alterna cada 24 horas, originando el día y la noche.',
  },
  {
    id: 'nat-12-txt-03',
    tipo: 'texto',
    pregunta: '¿Qué fuente de energía renovable aprovecha la luz solar mediante paneles?',
    tema: 'Energías Limpias',
    opciones: ['Energía solar fotovoltaica', 'Energía térmica de carbón', 'Energía nuclear de fisión', 'Energía fósil'],
    correcta: 0,
    pista: 'Utiliza rayos del Sol y no contamina el ambiente.',
    explicacionBreve:
      'Los paneles solares fotovoltaicos convierten directamente la radiación solar en electricidad limpia y renovable.',
  },
  {
    id: 'nat-12-txt-04',
    tipo: 'texto',
    pregunta: '¿Qué capa de gases rodea la Tierra y nos protege de los rayos solares dañinos?',
    tema: 'Atmósfera',
    opciones: ['La litosfera', 'La atmósfera', 'La hidrosfera', 'El manto terrestre'],
    correcta: 1,
    pista: 'Contiene el aire que respiramos y la capa de ozono.',
    explicacionBreve:
      'La atmósfera regula la temperatura del planeta, provee oxígeno y filtra radiación ultravioleta mediante la capa de ozono.',
  },
];

export const PREGUNTAS_NATURAE_POR_NIVEL: Record<number, PreguntaCienciasNaturae[]> = {
  10: [
    ...PREGUNTAS_TEXTO_NIVEL_10,
    ...PREGUNTAS_FAUNA_ARAGUA_NIVEL_10,
    ...PREGUNTAS_FAUNA_GENERAL_NIVEL_10,
  ],
  11: [...PREGUNTAS_NIVEL_11_BASE],
  12: [...PREGUNTAS_NIVEL_12_BASE],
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
 * Construye una cola equilibrada para el nivel indicado:
 * intercala preguntas de texto con retos de escucha (alternando Fauna de Aragua y Fauna General)
 * para garantizar variedad durante un recorrido de 20 casillas.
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
