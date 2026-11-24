/**
 * Banco pedagógico modular del Planeta Naturae (Bosque Cósmico).
 * Público objetivo: niños de 10 a 12 años (5.º y 6.º de primaria — Estado Aragua).
 *
 * Escalado completo por niveles (66 preguntas únicas totales):
 *  - Nivel 10 (Nivel 1 · Primeros pasos): 16 texto + 6 escucha (3 Aragua + 3 General) = 22 preguntas.
 *  - Nivel 11 (Nivel 2 · En camino):      16 texto + 6 escucha (3 Aragua + 3 General) = 22 preguntas.
 *  - Nivel 12 (Nivel 3 · Desafío final):  16 texto + 6 escucha (3 Aragua + 3 General) = 22 preguntas.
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
    opciones: ['Mediante huevos (ovíparos)', 'Por semillas en la tierra', 'Dividiéndose en dos como bacterias', 'Por esporas como los helechos'],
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

/* ────────────────────── NIVEL 11 · PREGUNTAS DE TEXTO (12) ────────────────────── */

export const PREGUNTAS_TEXTO_NIVEL_11: PreguntaCienciasNaturae[] = [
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
  {
    id: 'nat-11-txt-05',
    tipo: 'texto',
    pregunta: '¿En qué fase del ciclo del agua el vapor se enfría en las alturas y forma las nubes?',
    tema: 'Ciclo del Agua',
    opciones: ['Evaporación', 'Condensación', 'Erosión', 'Transpiración'],
    correcta: 1,
    pista: 'Es el paso justo después de la evaporación y antes de que llueva.',
    explicacionBreve:
      'Durante la condensación, el vapor de agua se enfría y se transforma en diminutas gotas líquidas que se agrupan en nubes.',
  },
  {
    id: 'nat-11-txt-06',
    tipo: 'texto',
    pregunta: '¿Cuáles son los órganos principales del sistema respiratorio donde el oxígeno pasa a la sangre?',
    tema: 'Sistema Respiratorio',
    opciones: ['Los riñones', 'Los pulmones', 'Los huesos', 'Los intestinos'],
    correcta: 1,
    pista: 'Se expanden dentro de nuestro pecho cada vez que inhalamos aire.',
    explicacionBreve:
      'Los pulmones contienen millones de alvéolos donde ocurre el intercambio de oxígeno hacia la sangre y la salida de dióxido de carbono.',
  },
  {
    id: 'nat-11-txt-07',
    tipo: 'texto',
    pregunta: '¿Qué gran cuerpo de agua natural se ubica entre los estados Aragua y Carabobo?',
    tema: 'Hidrografía de Aragua',
    opciones: ['Lago de Valencia (Tacarigua)', 'Lago de Maracaibo', 'Salto Ángel', 'Río Orinoco'],
    correcta: 0,
    pista: 'Es una cuenca endorreica rodeada de valles fértiles y montañas en la región central.',
    explicacionBreve:
      'El Lago de Valencia (o Tacarigua) es el segundo lago más grande de Venezuela y forma parte esencial de la geografía y ecosistemas de Aragua.',
  },
  {
    id: 'nat-11-txt-08',
    tipo: 'texto',
    pregunta: '¿Cómo se llama la adaptación que permite a un animal confundirse con el color o forma de su entorno?',
    tema: 'Adaptación Animal',
    opciones: ['Hibernación', 'Camuflaje', 'Migración', 'Fotosíntesis'],
    correcta: 1,
    pista: 'Lo usan camaleones, insectos palo y algunas ranas para esconderse de sus depredadores.',
    explicacionBreve:
      'El camuflaje ayuda a los animales a pasar desapercibidos frente a depredadores o acercarse sigilosamente a sus presas.',
  },
  {
    id: 'nat-11-txt-09',
    tipo: 'texto',
    pregunta: 'En la cadena alimenticia: hierba → conejo → águila, ¿qué lugar ocupa el águila?',
    tema: 'Cadenas Tróficas',
    opciones: ['Productor', 'Consumidor primario', 'Consumidor secundario o depredador', 'Mineral del suelo'],
    correcta: 2,
    pista: 'Se alimenta de un animal herbívoro, no directamente de plantas.',
    explicacionBreve:
      'El águila es un consumidor secundario (carnívoro) porque obtiene energía al alimentarse del conejo herbívoro.',
  },
  {
    id: 'nat-11-txt-10',
    tipo: 'texto',
    pregunta: '¿Qué órgano del sistema digestivo absorbe la mayor parte de los nutrientes de los alimentos?',
    tema: 'Sistema Digestivo',
    opciones: ['El esófago', 'El intestino delgado', 'La tráquea', 'El corazón'],
    correcta: 1,
    pista: 'Es un tubo largo con pliegues que pasa los nutrientes digeridos hacia la sangre.',
    explicacionBreve:
      'El intestino delgado absorbe vitaminas, azúcares, proteínas y grasas ya digeridas para distribuirlas a todo el cuerpo.',
  },
  {
    id: 'nat-11-txt-11',
    tipo: 'texto',
    pregunta: '¿Qué nombre recibe el nacimiento de una nueva planta a partir de una semilla con agua y calor?',
    tema: 'Reproducción Vegetal',
    opciones: ['Germinación', 'Combustión', 'Condensación', 'Solidificación'],
    correcta: 0,
    pista: 'Ocurre cuando la semilla se abre y saca su primera pequeña raíz y tallito.',
    explicacionBreve:
      'La germinación comienza cuando una semilla absorbe agua en condiciones adecuadas de temperatura y oxígeno, dando origen a una plántula.',
  },
  {
    id: 'nat-11-txt-12',
    tipo: 'texto',
    pregunta: '¿Por qué es tan importante proteger los bosques de montaña en las cabeceras de los ríos?',
    tema: 'Conservación Ambiental',
    opciones: [
      'Porque retienen la humedad, evitan deslaves y mantienen el agua limpia de los ríos',
      'Porque impiden que salga el Sol en el valle',
      'Porque convierten el agua dulce en agua salada',
      'Porque detienen el movimiento de las nubes',
    ],
    correcta: 0,
    pista: 'Las raíces sujetan el suelo y las hojas captan el agua de la neblina y la lluvia.',
    explicacionBreve:
      'Los bosques nublados actúan como esponjas naturales: regulan el caudal de los ríos, filtran el agua y protegen el suelo contra la erosión.',
  },
  {
    id: 'nat-11-txt-13',
    tipo: 'texto',
    pregunta: '¿Qué nombre recibe la caída del agua desde las nubes hacia la tierra en forma de lluvia o granizo?',
    tema: 'Ciclo del Agua',
    opciones: ['Precipitación', 'Evaporación', 'Germinación', 'Respiración'],
    correcta: 0,
    pista: 'Sucede cuando las gotas dentro de las nubes se vuelven demasiado pesadas para flotar.',
    explicacionBreve:
      'La precipitación devuelve el agua de las nubes a montañas, ríos y océanos, completando el ciclo hidrológico.',
  },
  {
    id: 'nat-11-txt-14',
    tipo: 'texto',
    pregunta: '¿Qué sistema del cuerpo humano recibe información de los sentidos y coordina nuestros movimientos?',
    tema: 'Cuerpo Humano',
    opciones: ['El sistema nervioso', 'El sistema óseo únicamente', 'El sistema digestivo', 'El sistema urinario'],
    correcta: 0,
    pista: 'Su órgano central es el cerebro, conectado con los nervios de todo el cuerpo.',
    explicacionBreve:
      'El sistema nervioso procesa señales visuales, auditivas y táctiles a gran velocidad para responder al entorno.',
  },
  {
    id: 'nat-11-txt-15',
    tipo: 'texto',
    pregunta: '¿Cómo se llaman los animales capaces de alimentarse tanto de plantas como de carne o insectos?',
    tema: 'Nutrición Animal',
    opciones: ['Omnívoros', 'Herbívoros estrictos', 'Descomponedores', 'Autótrofos'],
    correcta: 0,
    pista: 'El prefijo "omni" significa "todo", como el oso frontino o el ser humano.',
    explicacionBreve:
      'Los omnívoros tienen una dieta variada que incluye vegetales y proteínas animales, lo que les permite adaptarse a distintos ecosistemas.',
  },
  {
    id: 'nat-11-txt-16',
    tipo: 'texto',
    pregunta: '¿Cuál es la función principal del esqueleto en el cuerpo humano?',
    tema: 'Sistema Óseo',
    opciones: [
      'Dar soporte al cuerpo, permitir el movimiento y proteger órganos vitales',
      'Bombear la sangre por las venas',
      'Transformar la luz solar en alimento',
      'Producir lluvia dentro del organismo',
    ],
    correcta: 0,
    pista: 'Piensa en cómo las costillas cuidan el corazón y los pulmones, y el cráneo protege al cerebro.',
    explicacionBreve:
      'Los huesos sostienen el cuerpo, trabajan junto a los músculos para movernos y resguardan órganos delicados como el cerebro y el corazón.',
  },
];

/* ───────────── NIVEL 11 · ESCUCHA: FAUNA DEL ESTADO ARAGUA (3) ───────────── */

export const PREGUNTAS_FAUNA_ARAGUA_NIVEL_11: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-11-aud-aragua-01',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha este canto tan famoso en patios, parques y árboles de Aragua. ¿Qué ave estás escuchando?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Cristofué', 'Cóndor andino', 'Avestruz', 'Albatros'],
    correcta: 0,
    pista: 'Tiene pecho amarillo vibrante, antifaz negro y su propio canto parece pronunciar su nombre.',
    explicacionBreve:
      'El cristofué (Pitangus sulphuratus) es una de las aves más conocidas de Aragua y toda Venezuela; su llamado rítmico le dio su nombre popular.',
    audioSrc: '/audio/fauna/aragua/cristofue.mp3',
    imagenSrc: '/images/fauna/aragua/cristofue.jpg',
    animalNombre: 'Cristofué',
    nombreCientifico: 'Pitangus sulphuratus',
    habitat: 'Parques, jardines, ríos y bosques del Estado Aragua',
    descripcionSonido: 'Canto alegre de tres notas agudas que suena parecido a "¡cris-to-fué!".',
  },
  {
    id: 'nat-11-aud-aragua-02',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha estos chasquidos y graznidos nocturnos en cuevas de montaña venezolanas. ¿Qué ave única los produce?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Guácharo', 'Flamenco', 'Canario doméstico', 'Paloma bravía'],
    correcta: 0,
    pista: 'Se orienta en la oscuridad de las cavernas emitiendo clics con el eco, parecido a los murciélagos.',
    explicacionBreve:
      'El guácharo (Steatornis caripensis) es la única ave frugívora nocturna del mundo que navega mediante ecolocalización en cavernas húmedas.',
    audioSrc: '/audio/fauna/aragua/guacharo.mp3',
    imagenSrc: '/images/fauna/aragua/guacharo.jpg',
    animalNombre: 'Guácharo',
    nombreCientifico: 'Steatornis caripensis',
    habitat: 'Cuevas y bosques húmedos montañosos de Venezuela',
    descripcionSonido: 'Serie rápida de chasquidos secos combinados con graznidos ásperos en eco.',
  },
  {
    id: 'nat-11-aud-aragua-03',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha estos gruñidos y silbidos cortos junto a la orilla de la laguna. ¿Qué mamífero venezolano es?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Chigüire', 'Oso polar', 'Canguro', 'Zorro ártico'],
    correcta: 0,
    pista: 'Es el roedor más grande del mundo, excelente nadador y muy sociable en grupos junto al agua.',
    explicacionBreve:
      'El chigüire (Hydrochoerus hydrochaeris) se comunica mediante silbidos, ladridos cortos y ronroneos suaves para mantener unido a su grupo.',
    audioSrc: '/audio/fauna/aragua/chiguire.mp3',
    imagenSrc: '/images/fauna/aragua/chiguire.jpg',
    animalNombre: 'Chigüire',
    nombreCientifico: 'Hydrochoerus hydrochaeris',
    habitat: 'Humedales, ríos y lagunas de Venezuela',
    descripcionSonido: 'Silbidos suaves seguidos de gruñidos y ladridos cortos de alerta.',
  },
];

/* ─────────────── NIVEL 11 · ESCUCHA: FAUNA GENERAL (3) ─────────────── */

export const PREGUNTAS_FAUNA_GENERAL_NIVEL_11: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-11-aud-gen-01',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha estos silbidos y clics bajo el agua del océano. ¿Qué mamífero marino produce este sonido?',
    tema: 'Fauna General · Escucha',
    opciones: ['Tiburón blanco', 'Delfín', 'Medusa', 'Estrella de mar'],
    correcta: 1,
    pista: 'Es muy inteligente, respira aire al salir a la superficie y usa el sonido para orientarse.',
    explicacionBreve:
      'Los delfines emiten silbidos únicos (como un nombre propio) para saludarse y clics de ecolocalización para localizar peces.',
    audioSrc: '/audio/fauna/general/delfin.mp3',
    imagenSrc: '/images/fauna/general/delfin.jpg',
    animalNombre: 'Delfín',
    nombreCientifico: 'Delphinidae',
    habitat: 'Mares y océanos templados y tropicales',
    descripcionSonido: 'Silbidos agudos y alegres acompañados de rápidos clics repetitivos.',
  },
  {
    id: 'nat-11-aud-gen-02',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha este sonido rítmico en la hierba durante la noche. ¿Qué pequeño insecto lo produce?',
    tema: 'Fauna General · Escucha',
    opciones: ['Grillo', 'Mariposa monarca', 'Caracol de jardín', 'Lombriz'],
    correcta: 0,
    pista: 'No usa la boca para cantar: frota sus alas delanteras entre sí para emitir el sonido.',
    explicacionBreve:
      'El grillo produce su característico canto mediante la estridulación, frotando el borde dentado de una ala contra la otra.',
    audioSrc: '/audio/fauna/general/grillo.mp3',
    imagenSrc: '/images/fauna/general/grillo.jpg',
    animalNombre: 'Grillo',
    nombreCientifico: 'Gryllidae',
    habitat: 'Praderas, jardines y bordes de bosques',
    descripcionSonido: 'Chirrido agudo, constante y rítmico ("cri-cri-cri") al anochecer.',
  },
  {
    id: 'nat-11-aud-gen-03',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha este rugido poderoso que recorre la sabana. ¿Qué gran mamífero carnívoro es?',
    tema: 'Fauna General · Escucha',
    opciones: ['Cebra', 'León', 'Koala', 'Foca'],
    correcta: 1,
    pista: 'Es un gran felino que vive en manadas y cuyo rugido puede oírse a varios kilómetros.',
    explicacionBreve:
      'El rugido del león (Panthera leo) sirve para comunicar la ubicación de la manada y advertir a otros felinos sobre su territorio.',
    audioSrc: '/audio/fauna/general/leon.mp3',
    imagenSrc: '/images/fauna/general/leon.jpg',
    animalNombre: 'León',
    nombreCientifico: 'Panthera leo',
    habitat: 'Sabanas y praderas abiertas',
    descripcionSonido: 'Rugido profundo, potente y grave que resuena en la distancia.',
  },
];

/* ────────────────────── NIVEL 12 · PREGUNTAS DE TEXTO (16) ────────────────────── */

export const PREGUNTAS_TEXTO_NIVEL_12: PreguntaCienciasNaturae[] = [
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
  {
    id: 'nat-12-txt-05',
    tipo: 'texto',
    pregunta: '¿Cuánto tiempo tarda aproximadamente la Tierra en completar su movimiento de traslación alrededor del Sol?',
    tema: 'Movimientos Terrestres',
    opciones: ['24 horas', '365 días (un año)', '28 días', '12 horas'],
    correcta: 1,
    pista: 'Es la duración exacta de un año en nuestro calendario.',
    explicacionBreve:
      'La Tierra tarda 365 días y unas 6 horas en dar una vuelta completa alrededor del Sol, originando las estaciones en distintas regiones.',
  },
  {
    id: 'nat-12-txt-06',
    tipo: 'texto',
    pregunta: '¿Qué fuerza natural mantiene a los planetas girando en órbita alrededor del Sol y nos mantiene sobre el suelo?',
    tema: 'Fuerzas del Universo',
    opciones: ['La gravedad', 'La evaporación', 'La fotosíntesis', 'La erosión'],
    correcta: 0,
    pista: 'Es la atracción invisible que ejercen los cuerpos con gran masa.',
    explicacionBreve:
      'La gravedad atrae los objetos hacia el centro de la Tierra y mantiene unidos a los planetas y lunas en el Sistema Solar.',
  },
  {
    id: 'nat-12-txt-07',
    tipo: 'texto',
    pregunta: '¿Qué energía renovable aprovecha la fuerza del viento mediante grandes molinos o aerogeneradores?',
    tema: 'Energías Limpias',
    opciones: ['Energía eólica', 'Energía petrolera', 'Energía del carbón', 'Energía de gas fósil'],
    correcta: 0,
    pista: 'Su nombre viene de Eolo, el antiguo dios mitológico del viento.',
    explicacionBreve:
      'La energía eólica transforma el movimiento del viento en electricidad sin emitir gases contaminantes.',
  },
  {
    id: 'nat-12-txt-08',
    tipo: 'texto',
    pregunta: '¿Qué ocurre durante un eclipse solar visto desde la Tierra?',
    tema: 'Astronomía',
    opciones: [
      'La Luna se interpone entre el Sol y la Tierra proyectando su sombra',
      'Marte choca con la Luna',
      'El Sol se apaga durante un mes',
      'La Tierra deja de girar por completo',
    ],
    correcta: 0,
    pista: 'Los tres astros se alinean y nuestro satélite natural cubre parcialmente o totalmente el disco solar.',
    explicacionBreve:
      'En un eclipse solar, la Luna pasa justo entre el Sol y la Tierra bloqueando la luz solar en una franja del planeta.',
  },
  {
    id: 'nat-12-txt-09',
    tipo: 'texto',
    pregunta: '¿Cuál es el satélite natural de la Tierra que influye directamente en las mareas de los océanos?',
    tema: 'Sistema Tierra-Luna',
    opciones: ['La Luna', 'Fobos', 'Titán', 'Europa'],
    correcta: 0,
    pista: 'La vemos cambiar de fases cada noche en el cielo (nueva, creciente, llena y menguante).',
    explicacionBreve:
      'La atracción gravitatoria de la Luna sobre los océanos provoca el ascenso y descenso periódico de las mareas.',
  },
  {
    id: 'nat-12-txt-10',
    tipo: 'texto',
    pregunta: '¿Qué práctica ciudadana de las "3R" consiste en transformar vidrio, papel o plástico usado en nuevos materiales?',
    tema: 'Ecología y Sostenibilidad',
    opciones: ['Reciclar', 'Desperdiciar', 'Contaminar', 'Deforestar'],
    correcta: 0,
    pista: 'Forma parte de Reducir, Reutilizar y ...',
    explicacionBreve:
      'Reciclar reduce la basura en vertederos, ahorra energía y disminuye la extracción de materias primas de la naturaleza.',
  },
  {
    id: 'nat-12-txt-11',
    tipo: 'texto',
    pregunta: '¿Cuál es el planeta más grande del Sistema Solar, famoso por su Gran Mancha Roja?',
    tema: 'Sistema Solar',
    opciones: ['Marte', 'Júpiter', 'Mercurio', 'Venus'],
    correcta: 1,
    pista: 'Es un gigante gaseoso con decenas de lunas.',
    explicacionBreve:
      'Júpiter es el planeta de mayor tamaño y masa del Sistema Solar; su Gran Mancha Roja es una tormenta gigantesca.',
  },
  {
    id: 'nat-12-txt-12',
    tipo: 'texto',
    pregunta: '¿Qué nombre recibe el conjunto de todas las aguas del planeta Tierra (océanos, ríos, lagos y glaciares)?',
    tema: 'Capas de la Tierra',
    opciones: ['Hidrosfera', 'Atmósfera', 'Núcleo metálico', 'Corteza volcánica'],
    correcta: 0,
    pista: 'El prefijo "hidro" se refiere siempre al agua.',
    explicacionBreve:
      'La hidrosfera abarca toda el agua líquida, sólida y en vapor presente en la Tierra, cubriendo cerca del 70% de su superficie.',
  },
  {
    id: 'nat-12-txt-13',
    tipo: 'texto',
    pregunta: '¿Por qué el Paso Portachuelo en el Parque Nacional Henri Pittier (Aragua) es famoso a nivel mundial?',
    tema: 'Biodiversidad de Aragua',
    opciones: [
      'Es un corredor clave por donde migran miles de aves e insectos cada año',
      'Es un desierto de nieve perpetua',
      'Es un volcán submarino activo',
      'Es el lugar sin árboles más grande de América',
    ],
    correcta: 0,
    pista: 'Está en la montaña aragüeña y atrae científicos de todo el planeta para estudiar aves migratorias.',
    explicacionBreve:
      'El Paso Portachuelo en Aragua es uno de los corredores migratorios de aves, mariposas e insectos más estudiados del trópico.',
  },
  {
    id: 'nat-12-txt-14',
    tipo: 'texto',
    pregunta: '¿Qué cambio de estado ocurre cuando el hielo sólido se derrite al calentarse y pasa a agua líquida?',
    tema: 'Estados de la Materia',
    opciones: ['Fusión', 'Solidificación', 'Condensación', 'Sublimación inversa'],
    correcta: 0,
    pista: 'Es lo opuesto a la congelación o solidificación.',
    explicacionBreve:
      'Durante la fusión, un sólido absorbe calor y sus partículas ganan movilidad hasta convertirse en líquido.',
  },
  {
    id: 'nat-12-txt-15',
    tipo: 'texto',
    pregunta: '¿Qué consecuencia provoca el exceso de gases de efecto invernadero liberados por fábricas y vehículos?',
    tema: 'Cambio Climático',
    opciones: [
      'Aumenta la temperatura promedio del planeta (calentamiento global)',
      'Desaparece la gravedad terrestre',
      'Se detiene el movimiento de rotación',
      'Convierte la atmósfera en hielo sólido',
    ],
    correcta: 0,
    pista: 'Esos gases atrapan más calor del necesario dentro de la atmósfera.',
    explicacionBreve:
      'El exceso de CO2 y otros gases intensifica el efecto invernadero, alterando climas, lluvias y ecosistemas en todo el planeta.',
  },
  {
    id: 'nat-12-txt-16',
    tipo: 'texto',
    pregunta: '¿Qué tipo de energía utiliza la fuerza de la caída del agua en represas para generar electricidad en Venezuela?',
    tema: 'Energías Renovables',
    opciones: ['Energía hidroeléctrica', 'Energía geotérmica volcánica', 'Energía de carbón', 'Energía nuclear'],
    correcta: 0,
    pista: 'Combina las palabras "hidro" (agua) y "eléctrica".',
    explicacionBreve:
      'Las centrales hidroeléctricas usan la fuerza de ríos caudalosos para mover turbinas y producir electricidad renovable.',
  },
];

/* ───────────── NIVEL 12 · ESCUCHA: FAUNA DEL ESTADO ARAGUA (3) ───────────── */

export const PREGUNTAS_FAUNA_ARAGUA_NIVEL_12: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-12-aud-aragua-01',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha este rugido grave y seco entre la selva nublada venezolana. ¿Qué gran felino americano es?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Jaguar', 'Gato doméstico', 'Lobo marino', 'Oso hormiguero'],
    correcta: 0,
    pista: 'Es el felino más grande de América, de pelaje dorado con manchas en roseta y gran nadador.',
    explicacionBreve:
      'El jaguar (Panthera onca) es un depredador clave para el equilibrio ecológico de las selvas venezolanas y su conservación es prioritaria.',
    audioSrc: '/audio/fauna/aragua/jaguar.mp3',
    imagenSrc: '/images/fauna/aragua/jaguar.jpg',
    animalNombre: 'Jaguar',
    nombreCientifico: 'Panthera onca',
    habitat: 'Selvas húmedas, montañas y bosques tropicales de Venezuela',
    descripcionSonido: 'Gruñido profundo, ronco y repetitivo como una sierra grave en la selva.',
  },
  {
    id: 'nat-12-aud-aragua-02',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha este zumbido rápido acompañado de trinos diminutos junto a las flores de Aragua. ¿Qué ave es?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Colibrí', 'Cóndor', 'Buitre negro', 'Flamenco'],
    correcta: 0,
    pista: 'Es una de las aves más pequeñas del mundo y puede volar hacia atrás batiendo rapidísimo sus alas.',
    explicacionBreve:
      'Los colibríes (Trochilidae) son polinizadores esenciales de las selvas de Aragua; el rápido aleteo produce su inconfundible zumbido.',
    audioSrc: '/audio/fauna/aragua/colibri.mp3',
    imagenSrc: '/images/fauna/aragua/colibri.jpg',
    animalNombre: 'Colibrí',
    nombreCientifico: 'Trochilidae',
    habitat: 'Jardines, bosques nublados y parques del Estado Aragua',
    descripcionSonido: 'Zumbido vibrante de aleteo veloz con pequeños chirridos agudos.',
  },
  {
    id: 'nat-12-aud-aragua-03',
    tipo: 'audio_animal',
    categoriaFauna: 'aragua',
    pregunta: 'Escucha este canto nocturno agudo entre las hojas húmedas del bosque nublado de Aragua. ¿Qué pequeño anfibio es?',
    tema: 'Fauna de Aragua · Escucha',
    opciones: ['Rana arborícola', 'Iguana verde', 'Pez globo', 'Caimán'],
    correcta: 0,
    pista: 'Tiene ventosas diminutas en los dedos para trepar hojas y ramas húmedas durante la noche.',
    explicacionBreve:
      'Las ranas arborícolas habitan los bosques húmedos de Aragua y son bioindicadoras: su presencia demuestra que el ecosistema está sano.',
    audioSrc: '/audio/fauna/aragua/rana-arboricola.mp3',
    imagenSrc: '/images/fauna/aragua/rana-arboricola.jpg',
    animalNombre: 'Rana arborícola',
    nombreCientifico: 'Hylidae',
    habitat: 'Bosques nublados y quebradas húmedas de Aragua',
    descripcionSonido: 'Silbidos cortos, agudos y repetitivos entre las ramas tras la lluvia.',
  },
];

/* ─────────────── NIVEL 12 · ESCUCHA: FAUNA GENERAL (3) ─────────────── */

export const PREGUNTAS_FAUNA_GENERAL_NIVEL_12: PreguntaCienciasNaturae[] = [
  {
    id: 'nat-12-aud-gen-01',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha este barrito potente y agudo. ¿Qué gigante mamífero terrestre produce este sonido?',
    tema: 'Fauna General · Escucha',
    opciones: ['Elefante', 'Jirafa', 'Hipopótamo enano', 'Ciervo'],
    correcta: 0,
    pista: 'Usa su larga trompa para emitir este sonido cuando saluda a su manada o da una señal de alerta.',
    explicacionBreve:
      'El elefante se comunica tanto con barritos audibles como con vibraciones muy graves que viajan por el suelo a kilómetros.',
    audioSrc: '/audio/fauna/general/elefante.mp3',
    imagenSrc: '/images/fauna/general/elefante.jpg',
    animalNombre: 'Elefante',
    nombreCientifico: 'Elephantidae',
    habitat: 'Sabanas y bosques tropicales de África y Asia',
    descripcionSonido: 'Barrito resonante y metálico parecido a una trompeta potente.',
  },
  {
    id: 'nat-12-aud-gen-02',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha este canto profundo y melódico que viaja por kilómetros bajo el océano. ¿Qué animal marino es?',
    tema: 'Fauna General · Escucha',
    opciones: ['Ballena jorobada', 'Pulpo común', 'Cangrejo azul', 'Caballito de mar'],
    correcta: 0,
    pista: 'Es uno de los mamíferos más grandes del planeta y sus cantos submarinos son famosos por su complejidad.',
    explicacionBreve:
      'Las ballenas jorobadas (Megaptera novaeangliae) emiten secuencias largas de notas graves y agudas que recorren grandes distancias en el mar.',
    audioSrc: '/audio/fauna/general/ballena.mp3',
    imagenSrc: '/images/fauna/general/ballena.jpg',
    animalNombre: 'Ballena jorobada',
    nombreCientifico: 'Megaptera novaeangliae',
    habitat: 'Océanos de todo el planeta (migraciones marinas)',
    descripcionSonido: 'Largo canto submarino resonante con notas graves y melodiosas.',
  },
  {
    id: 'nat-12-aud-gen-03',
    tipo: 'audio_animal',
    categoriaFauna: 'general',
    pregunta: 'Escucha este chillido agudo que desciende desde lo alto de las montañas. ¿Qué ave rapaz estás oyendo?',
    tema: 'Fauna General · Escucha',
    opciones: ['Águila', 'Gallina', 'Pato silvestre', 'Pingüino'],
    correcta: 0,
    pista: 'Tiene una vista extraordinaria, grandes alas planeadoras y garras fuertes.',
    explicacionBreve:
      'Las águilas aprovechan corrientes térmicas de aire para planear a gran altura y usan llamados agudos para comunicarse con su pareja.',
    audioSrc: '/audio/fauna/general/aguila.mp3',
    imagenSrc: '/images/fauna/general/aguila.jpg',
    animalNombre: 'Águila',
    nombreCientifico: 'Accipitridae',
    habitat: 'Montañas, cañones y bosques abiertos',
    descripcionSonido: 'Chillido agudo, claro y penetrante desde las alturas.',
  },
];

export const PREGUNTAS_NATURAE_POR_NIVEL: Record<number, PreguntaCienciasNaturae[]> = {
  10: [
    ...PREGUNTAS_TEXTO_NIVEL_10,
    ...PREGUNTAS_FAUNA_ARAGUA_NIVEL_10,
    ...PREGUNTAS_FAUNA_GENERAL_NIVEL_10,
  ],
  11: [
    ...PREGUNTAS_TEXTO_NIVEL_11,
    ...PREGUNTAS_FAUNA_ARAGUA_NIVEL_11,
    ...PREGUNTAS_FAUNA_GENERAL_NIVEL_11,
  ],
  12: [
    ...PREGUNTAS_TEXTO_NIVEL_12,
    ...PREGUNTAS_FAUNA_ARAGUA_NIVEL_12,
    ...PREGUNTAS_FAUNA_GENERAL_NIVEL_12,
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
