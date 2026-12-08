export type LegalDocId = 'cookies' | 'uso' | 'terminos' | 'privacidad';

export const LEGAL_DOCS_VERSION = '1.0';
export const LEGAL_EFFECTIVE_DATE = 'Diciembre 2026';
export const LEGAL_CONTACT_EMAIL = 'benyermedina@gmail.com';
export const LEGAL_INSTITUTION =
  'Universidad Politécnica Territorial de Aragua "Federico Brito Figueroa" (UPTA)';
export const LEGAL_JURISDICTION = 'República Bolivariana de Venezuela';

export interface LegalTeamMember {
  name: string;
  email: string;
  role: string;
}

export const LEGAL_DEVELOPMENT_TEAM: LegalTeamMember[] = [
  {
    name: 'Benyer Medina',
    email: 'benyermedina@gmail.com',
    role: 'Equipo de Desarrollo y Diseño · Contacto Principal',
  },
  {
    name: 'Francisco Barrios',
    email: 'francisco.barrios2310@gmail.com',
    role: 'Equipo de Desarrollo y Diseño',
  },
  {
    name: 'Eduardo Martin',
    email: 'eduardomartin6012@gmail.com',
    role: 'Equipo de Desarrollo y Diseño',
  },
];

export interface LegalTable {
  headers: string[];
  rows: string[][];
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: LegalTable;
}

export interface LegalDocumentDefinition {
  id: LegalDocId;
  code: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  filename: string;
  accentHex: string;
  accentRgb: [number, number, number];
  summary: string;
  sections: LegalSection[];
}

export const LEGAL_DOCUMENTS: Record<LegalDocId, LegalDocumentDefinition> = {
  cookies: {
    id: 'cookies',
    code: 'DOC-LEG-01 · COOKIES',
    shortLabel: 'Política de Cookies',
    title: 'Política de Cookies y Almacenamiento Local',
    subtitle: 'Transparencia sobre cookies técnicas, almacenamiento local y Modo PLUS sin internet',
    filename: 'politica-de-cookies-universo-upta.pdf',
    accentHex: '#67E8F9',
    accentRgb: [2, 132, 199],
    summary:
      'Universo del Conocimiento utiliza exclusivamente cookies técnicas propias y mecanismos de almacenamiento local (localStorage, IndexedDB y Service Worker) necesarios para recordar tu sesión, preferencias de accesibilidad (como Lectura Fácil) y respaldo educativo sin conexión. No empleamos cookies publicitarias ni rastreadores comerciales de terceros.',
    sections: [
      {
        heading: '1. ¿Qué son las cookies y el almacenamiento local?',
        paragraphs: [
          'Las cookies son pequeños archivos de texto que el navegador guarda en el equipo o dispositivo móvil para recordar configuraciones básicas entre visitas. Adicionalmente, las aplicaciones web modernas utilizan tecnologías equivalentes en el navegador —como localStorage, IndexedDB y caché de Service Worker— para ofrecer continuidad de sesión, accesibilidad visual y funcionamiento sin conexión a internet.',
          'En Universo del Conocimiento, plataforma educativa gratuita desarrollada en el marco de la UPTA, estas tecnologías cumplen un propósito estrictamente técnico y pedagógico.',
        ],
      },
      {
        heading: '2. Inventario de cookies y tecnologías utilizadas',
        paragraphs: [
          'A continuación se detallan las cookies propias y registros de almacenamiento local empleados por la plataforma según el modo de operación activo (Modo NUBE o Modo PLUS offline):',
        ],
        table: {
          headers: ['Clave / Tecnología', 'Tipo y ámbito', 'Finalidad educativa', 'Duración'],
          rows: [
            [
              'universo_cookie_consent / universo-cookie-consent',
              'Cookie propia y localStorage (Esencial)',
              'Registrar tu decisión sobre el aviso de cookies y preferencias.',
              '12 meses',
            ],
            [
              'universo-legal-registration-consent',
              'localStorage (Esencial)',
              'Dejar constancia de aceptación de políticas legales en el registro.',
              'Persistente local',
            ],
            [
              'auth-storage / sesión local',
              'localStorage (Esencial)',
              'Mantener identificada la sesión activa (Estudiante, Tutor o Admin).',
              'Hasta cerrar sesión',
            ],
            [
              'universo-theme / universo-style-mode-v2 / universo-easy-reading',
              'localStorage (Preferencias UI)',
              'Recordar tema oscuro/claro, Modo Original/Eco y Lectura Fácil.',
              'Persistente local',
            ],
            [
              'universo-local-db-enabled / PowerSync IndexedDB',
              'IndexedDB / SQLite local (Modo PLUS)',
              'Respaldar progreso, estrellas, combustible 25/25 y preguntas sin internet.',
              'Solo en Modo PLUS',
            ],
            [
              'Service Worker (/sw.js) y Cache Storage',
              'Caché PWA del navegador (Modo PLUS)',
              'Permitir abrir tableros, audios e imágenes sin conexión activa.',
              'Desactivable en Nube',
            ],
          ],
        },
      },
      {
        heading: '3. Ausencia total de cookies publicitarias o de rastreo comercial',
        paragraphs: [
          'Universo del Conocimiento está dirigido a niños, niñas y adolescentes de primaria (10 a 12 años), docentes tutores y administradores escolares en la República Bolivariana de Venezuela. En estricto respeto de la LOPNNA:',
        ],
        bullets: [
          'No utilizamos cookies de publicidad comportamental, remarketing ni redes de anuncios.',
          'No vendemos, cedemos ni compartimos perfiles de navegación con terceros o intermediarios comerciales.',
          'No realizamos seguimiento de actividad fuera de esta plataforma educativa.',
        ],
      },
      {
        heading: '4. Diferencia entre Modo NUBE y Modo PLUS',
        paragraphs: [
          'La plataforma admite dos modos configurables por la administración:',
        ],
        bullets: [
          'Modo NUBE (Solo en línea): Todas las consultas y el progreso se almacenan directamente en Supabase. En este modo se desactivan el repositorio local PowerSync y el Service Worker offline.',
          'Modo PLUS (Respaldo sin internet): Además de sincronizar con Supabase cuando hay internet, guarda una copia local en IndexedDB/SQLite y Cache Storage para permitir continuar misiones educativas sin conexión.',
        ],
      },
      {
        heading: '5. Gestión, bloqueo o eliminación de cookies',
        paragraphs: [
          'Al ingresar a la plataforma se muestra un aviso inmediato que permite aceptar todas las cookies técnicas y de preferencias o limitarlas exclusivamente a las esenciales. Asimismo, el usuario, madre, padre o representante puede modificar su elección desde el enlace "Preferencias de cookies" en el pie de página o borrar cookies y almacenamiento del sitio desde la configuración de su navegador.',
          'Ten en cuenta que deshabilitar o borrar las cookies y claves esenciales de sesión cerrará tu cuenta activa y restablecerá preferencias locales como el tema o el modo de Lectura Fácil.',
        ],
      },
      {
        heading: '6. Contacto sobre Cookies',
        paragraphs: [
          `Si tienes dudas sobre el funcionamiento de las cookies o tecnologías locales de Universo del Conocimiento, puedes escribir al correo oficial del proyecto: ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
    ],
  },

  uso: {
    id: 'uso',
    code: 'DOC-LEG-02 · USO',
    shortLabel: 'Políticas de Uso',
    title: 'Políticas de Uso de la Plataforma',
    subtitle: 'Normas de convivencia escolar, roles académicos y uso responsable de herramientas digitales',
    filename: 'politicas-de-uso-universo-upta.pdf',
    accentHex: '#6EE7B7',
    accentRgb: [5, 150, 105],
    summary:
      'Estas Políticas de Uso establecen las reglas de comportamiento y aprovechamiento pedagógico dentro de Universo del Conocimiento, garantizando un entorno seguro, respetuoso, gratuito y libre de fraudes o contenido inapropiado para estudiantes de 10 a 12 años, tutores y administradores.',
    sections: [
      {
        heading: '1. Propósito estrictamente educativo y sin fines de lucro',
        paragraphs: [
          'Universo del Conocimiento es un proyecto académico desarrollado para reforzar competencias de primaria (estudiantes de 10 a 12 años) en Matemáticas (Planeta Numérix), Lenguaje (Planeta Letralia), Ciencias (Planeta Naturae) y Minijuegos interactivos.',
          'Queda prohibido utilizar la plataforma con fines comerciales, promocionales, políticos o ajenos a la enseñanza y evaluación escolar.',
        ],
      },
      {
        heading: '2. Supervisión recomendada para menores (LOPNNA)',
        paragraphs: [
          'De conformidad con los principios de protección integral contemplados en la Ley Orgánica para la Protección de Niños, Niñas y Adolescentes (LOPNNA) en la República Bolivariana de Venezuela, se recomienda que el registro, la configuración inicial y el seguimiento de uso de estudiantes menores de edad cuenten con el acompañamiento y supervisión de su madre, padre, representante legal o docente tutor.',
        ],
      },
      {
        heading: '3. Roles autorizados y responsabilidades',
        paragraphs: [
          'El acceso a Universo del Conocimiento se organiza en tres perfiles diferenciados:',
        ],
        table: {
          headers: ['Rol', 'Funciones permitidas', 'Deberes principales'],
          rows: [
            [
              'Estudiante',
              'Explorar planetas y niveles, jugar retos, usar pistas y asistente de voz.',
              'Mantener respeto en sus datos de perfil y responder de forma honesta.',
            ],
            [
              'Tutor / Docente',
              'Consultar progreso y estrellas de estudiantes asignados y usar Copiloto IA.',
              'Acompañar pedagógicamente, cuidar la confidencialidad y validar reportes.',
            ],
            [
              'Administrador',
              'Aprobar cuentas pendientes, asignar roles, vincular tutores y ajustar modos.',
              'Velar por la seguridad, integridad académica y acceso autorizado al aula.',
            ],
          ],
        },
      },
      {
        heading: '4. Conducta aceptable y prohibiciones',
        paragraphs: [
          'Para preservar un entorno sano para niños y docentes, todos los usuarios se comprometen a cumplir las siguientes reglas:',
        ],
        bullets: [
          'Identidad veraz y respetuosa: No usar nombres ofensivos, lenguaje vulgar, apodos discriminatorios ni suplantar a compañeros, docentes o autoridades.',
          'Resguardo de credenciales: No compartir contraseñas ni intentar acceder a cuentas de otros estudiantes, tutores o administradores.',
          'Integridad del juego educativo: Está prohibido manipular artificialmente el progreso, estrellas o el sistema de combustible diario (25/25) mediante scripts, modificación manual de caché/peticiones o herramientas de automatización.',
          'Uso seguro de infraestructura: No realizar pruebas de sobrecarga, inyección de código, extracción masiva automatizada (scraping) ni interferir con los servicios de Supabase o PowerSync.',
        ],
      },
      {
        heading: '5. Uso responsable de micrófono, voz e Inteligencia Artificial',
        paragraphs: [
          'La plataforma ofrece un asistente de voz estelar que lee preguntas en voz alta y permite dictar respuestas cortas mediante el micrófono del navegador (previa autorización explícita del usuario en el navegador). Se debe utilizar en espacios tranquilos y únicamente para responder reactivos educativos.',
          'Para tutores, el Copiloto IA genera diagnósticos pedagógicos y reportes de apoyo basados en avances escolares. Estas sugerencias tienen carácter orientador y nunca sustituyen el criterio profesional del docente ni el acompañamiento familiar.',
        ],
      },
      {
        heading: '6. Aprobación, suspensión o revocación de cuentas',
        paragraphs: [
          'Toda cuenta nueva inicia en estado pendiente hasta ser validada por un administrador autorizado. Ante incumplimientos reiterados de estas Políticas de Uso o ingreso de datos falsos, la administración podrá desactivar o eliminar el acceso correspondiente sin previo aviso para proteger a la comunidad estudiantil.',
        ],
      },
      {
        heading: '7. Reporte de incidencias y contacto',
        paragraphs: [
          `Cualquier abuso, falla de seguridad o solicitud de revisión de cuenta puede comunicarse directamente a ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
    ],
  },

  terminos: {
    id: 'terminos',
    code: 'DOC-LEG-03 · TÉRMINOS',
    shortLabel: 'Términos y Condiciones',
    title: 'Términos y Condiciones de Uso',
    subtitle: 'Marco institucional UPTA, licenciamiento académico y condiciones legales del servicio',
    filename: 'terminos-y-condiciones-universo-upta.pdf',
    accentHex: '#D8B4FE',
    accentRgb: [126, 34, 206],
    summary:
      'Los presentes Términos y Condiciones regulan el acceso y utilización del entorno educativo Universo del Conocimiento, desarrollado en el ámbito académico de la UPTA bajo las leyes de la República Bolivariana de Venezuela, incluyendo la protección especial de niños, niñas y adolescentes (LOPNNA).',
    sections: [
      {
        heading: '1. Aceptación de los Términos',
        paragraphs: [
          'Al crear una cuenta, marcar la aceptación legal previa al registro o navegar e interactuar dentro de Universo del Conocimiento, el usuario manifiesta su aceptación general de estos Términos y Condiciones, junto con las Políticas de Uso, la Política de Privacidad y la Política de Cookies.',
          'En el caso de estudiantes menores de edad (10 a 12 años), se recomienda la supervisión y conocimiento de su madre, padre, representante legal o docente encargado antes de completar el registro.',
        ],
      },
      {
        heading: '2. Titularidad académica y Equipo responsable',
        paragraphs: [
          `Universo del Conocimiento es una iniciativa tecnológica y pedagógica desarrollada en vinculación con la ${LEGAL_INSTITUTION}, sin fines lucrativos ni explotación comercial.`,
          'El diseño, arquitectura de software, mecánicas educativas, recursos visuales y documentación pertenecen a su Equipo de Desarrollo y Diseño:',
        ],
        bullets: [
          'Benyer Medina (benyermedina@gmail.com) - Desarrollo, Arquitectura y Contacto Legal.',
          'Francisco Barrios (francisco.barrios2310@gmail.com) - Desarrollo y Diseño Educativo.',
          'Eduardo Martin (eduardomartin6012@gmail.com) - Desarrollo y Diseño de Experiencia.',
        ],
      },
      {
        heading: '3. Registro y activación de cuentas',
        paragraphs: [
          'El proceso de registro solicita nombre completo, correo electrónico, nombre de usuario y contraseña. Todas las cuentas recién creadas permanecen en estado pendiente de aprobación administrativa.',
          'El administrador escolar verifica la solicitud y asigna o valida el rol correspondiente (Estudiante o Tutor) antes de habilitar el inicio de sesión en la plataforma.',
        ],
      },
      {
        heading: '4. Gratuidad, disponibilidad y modos de operación',
        paragraphs: [
          'El uso de Universo del Conocimiento es completamente gratuito. No existen compras integradas, suscripciones pagas ni anuncios comerciales.',
          'La plataforma funciona en línea mediante infraestructura en la nube (Supabase) y ofrece opcionalmente el Modo PLUS offline (mediante PowerSync SQLite local y Service Worker) para continuidad educativa ante interrupciones de internet. Debido a su naturaleza académica, el servicio se proporciona "tal cual" y "según disponibilidad", pudiendo recibir actualizaciones o mantenimientos programados.',
        ],
      },
      {
        heading: '5. Propiedad intelectual',
        paragraphs: [
          'Los textos, preguntas, tableros temáticos (Numérix, Letralia y Naturae), logotipos, interfaces Liquid Glass, código fuente y documentos PDF generados por la plataforma están protegidos por derechos de autor y propiedad intelectual académica en favor del Equipo de Desarrollo y Diseño y la comunidad UPTA.',
          'Se autoriza su uso personal, familiar y escolar en aulas o actividades formativas. No se permite la comercialización, redistribución con ánimo de lucro ni apropiación de la obra como propia.',
        ],
      },
      {
        heading: '6. Herramientas de voz e Inteligencia Artificial pedagógica',
        paragraphs: [
          'La plataforma integra lectura en voz alta y reconocimiento de voz del navegador (Web Speech API), así como generación asistida de reportes pedagógicos para tutores mediante modelos de Inteligencia Artificial.',
          'Aunque los prompts y validaciones están calibrados para el nivel de primaria, los resultados de la IA sirven de apoyo didáctico y no constituyen un dictamen psicológico o certificación académica oficial.',
        ],
      },
      {
        heading: '7. Limitación de responsabilidad y vigencia',
        paragraphs: [
          'El Equipo de Desarrollo y Diseño y la UPTA no serán responsables por fallas derivadas de conexiones de internet de terceros, incompatibilidades en navegadores desactualizados, pérdida de datos por borrado manual de IndexedDB/caché en equipos compartidos durante modo offline, o uso indebido de contraseñas por parte del usuario.',
          'Podremos actualizar estos Términos cuando evolucione la plataforma; las nuevas versiones serán publicadas con fecha actualizada y estarán disponibles en PDF.',
        ],
      },
      {
        heading: '8. Legislación aplicable',
        paragraphs: [
          `Estos Términos se rigen e interpretan conforme a las leyes de la ${LEGAL_JURISDICTION}, atendiendo prioritariamente al interés superior del niño, niña y adolescente establecido en la LOPNNA. Para consultas legales o institucionales, escríbenos a ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
    ],
  },

  privacidad: {
    id: 'privacidad',
    code: 'DOC-LEG-04 · PRIVACIDAD',
    shortLabel: 'Política de Privacidad',
    title: 'Política de Privacidad y Protección de Datos',
    subtitle: 'Cuidado estricto de datos escolares y protección de menores conforme a la LOPNNA',
    filename: 'politica-de-privacidad-universo-upta.pdf',
    accentHex: '#FDE68A',
    accentRgb: [217, 119, 6],
    summary:
      'En Universo del Conocimiento la privacidad de los niños, niñas y adolescentes es prioritaria. Solo recopilamos los datos mínimos indispensables para identificar la cuenta escolar y guardar el avance educativo, sin publicidad, sin rastreo comercial y con resguardo claro entre la nube (Supabase) y el dispositivo local (Modo PLUS).',
    sections: [
      {
        heading: '1. Responsables del tratamiento y contacto',
        paragraphs: [
          `El responsable del tratamiento de los datos gestionados en Universo del Conocimiento es el Equipo de Desarrollo y Diseño del proyecto educativo vinculado a la ${LEGAL_INSTITUTION}.`,
          `Canal directo de privacidad y ejercicio de derechos: ${LEGAL_CONTACT_EMAIL} (Benyer Medina, junto a Francisco Barrios y Eduardo Martin).`,
        ],
      },
      {
        heading: '2. Principio de minimización y datos recopilados',
        paragraphs: [
          'Recopilamos únicamente la información estrictamente necesaria para el aprendizaje gamificado y el seguimiento docente:',
        ],
        table: {
          headers: ['Categoría', 'Datos concretos', 'Finalidad exclusiva'],
          rows: [
            [
              'Identificación de cuenta',
              'Nombre completo, usuario, correo, contraseña y rol.',
              'Crear la cuenta, validar acceso por admin y mostrar el perfil.',
            ],
            [
              'Progreso académico',
              'Nivel completado, estrellas (0 a 7), combustible (25/25) y última sesión.',
              'Desbloquear planetas, guardar avance y habilitar reportes.',
            ],
            [
              'Vínculo escolar',
              'Relación tutor_id <-> estudiante_id asignada por admin.',
              'Permitir al docente tutor consultar únicamente a sus estudiantes.',
            ],
            [
              'Preferencias de acceso',
              'Tema visual, Lectura Fácil, modo de diseño y consentimiento.',
              'Adaptar la lectura e interfaz en el navegador del usuario.',
            ],
          ],
        },
      },
      {
        heading: '3. Protección reforzada de niños, niñas y adolescentes (LOPNNA)',
        paragraphs: [
          'Dado que la plataforma atiende a estudiantes de 10 a 12 años en la República Bolivariana de Venezuela, aplicamos salvaguardas alineadas con la LOPNNA:',
        ],
        bullets: [
          'No solicitamos ubicación GPS, documentos de identidad, fotografías personales ni datos biométricos.',
          'No existen chats públicos abiertos entre desconocidos, perfiles indexables en buscadores ni exposición pública de correos de menores.',
          'Los tutores únicamente visualizan el progreso académico de los estudiantes que un administrador les haya asignado expresamente.',
          'Recomendamos que padres, madres, representantes o docentes acompañen la creación y supervisión de las cuentas infantiles.',
        ],
      },
      {
        heading: '4. Almacenamiento en Supabase y respaldo local en Modo PLUS',
        paragraphs: [
          'La base de datos principal en la nube opera sobre Supabase (con conexiones cifradas HTTPS/TLS). Cuando el administrador activa el Modo PLUS para aulas sin internet estable, los datos de progreso y cuentas necesarias se replican localmente en la base SQLite/IndexedDB del navegador mediante PowerSync y se sincronizan al recuperar conexión.',
          'En equipos escolares compartidos donde se use Modo PLUS, recomendamos cerrar sesión al terminar o activar el Modo NUBE cuando se cuente con internet permanente para evitar que terceros accedan al almacenamiento local del navegador.',
        ],
      },
      {
        heading: '5. Uso del micrófono y procesamiento de voz',
        paragraphs: [
          'Cuando el estudiante presiona el botón de micrófono para responder por voz o escuchar la lectura del Asistente Estelar, el procesamiento se realiza directamente a través de la API de voz nativa del navegador web (Web Speech API), solicitando permiso explícito al navegador.',
          'Universo del Conocimiento NO graba, NO almacena archivos de audio de la voz del menor ni envía grabaciones de micrófono a servidores propios.',
        ],
      },
      {
        heading: '6. Copiloto IA pedagógico y ausencia de cesión comercial',
        paragraphs: [
          'Cuando un tutor genera un reporte pedagógico en el panel docente, únicamente se envían métricas resumidas de desempeño académico (niveles completados y estrellas) al proveedor de generación de texto educativo para redactar recomendaciones didácticas. Jamás vendemos ni alquilamos datos personales a terceros.',
        ],
      },
      {
        heading: '7. Derechos de acceso, rectificación y eliminación',
        paragraphs: [
          'Los usuarios adultos, tutores y las madres, padres o representantes legales de estudiantes menores pueden solicitar en cualquier momento la consulta, corrección, actualización o eliminación definitiva de los datos asociados a una cuenta.',
          `Para ejercer estos derechos o hacer preguntas de privacidad, envía un correo a ${LEGAL_CONTACT_EMAIL} indicando el nombre de usuario y la solicitud.`,
        ],
      },
    ],
  },
};

export const LEGAL_DOCUMENTS_LIST: LegalDocumentDefinition[] = [
  LEGAL_DOCUMENTS.cookies,
  LEGAL_DOCUMENTS.uso,
  LEGAL_DOCUMENTS.terminos,
  LEGAL_DOCUMENTS.privacidad,
];
