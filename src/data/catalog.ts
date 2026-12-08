import type { WaChannel } from '../lib/whatsapp';

export type CourseCategory = 'docentes' | 'coar' | 'pre_unsch' | 'olimpiadas';
export type CourseModality = 'presencial' | 'virtual' | 'hibrido';

export interface CourseModuleItem {
  title: string;
  hours: number;
  topics: string;
}

export interface ProgramItem {
  id: string;
  slug: string;
  title: string;
  category: CourseCategory;
  categoryLabel: string;
  shortSummary: string;
  bannerUrl: string;
  iconUrl: string;
  modality: CourseModality;
  modalityLabel: string;
  hours: number;
  startDateLabel: string;
  scheduleLabel: string;
  investmentAmount: number;
  investmentLabel: string;
  promoLabel?: string;
  certType: 'privada' | 'convenio_ayni';
  certLabel: string;
  waChannel: WaChannel;
  isFeatured: boolean;
  modules: CourseModuleItem[];
}

export const INITIAL_PROGRAMS: ProgramItem[] = [
  {
    id: 'c-01',
    slug: 'nombramiento-ebr-2027',
    title: 'Nombramiento y Ascenso EBR 2027 — XII Seminario Taller',
    category: 'docentes',
    categoryLabel: 'Docentes MINEDU',
    shortSummary: 'Inicial, Primaria y Secundaria. Decimosegundo Seminario Taller (12 años de trayectoria) con simulacros cronometrados.',
    bannerUrl: '/assets/cursos/curso_banner_nombramiento.webp',
    iconUrl: '/assets/icons/vigotsky_icon_nombramiento.png',
    modality: 'hibrido',
    modalityLabel: 'Híbrido (Presencial Huamanga + Virtual)',
    hours: 200,
    startDateLabel: 'XII Seminario Taller (Horas finales por confirmar)',
    scheduleLabel: 'Sábados 9:00 a. m. – 1:00 p. m. y Martes 7:00 p. m.',
    investmentAmount: 180,
    investmentLabel: 'S/ 180 regular',
    promoLabel: 'S/ 150 pronto pago',
    certType: 'convenio_ayni',
    certLabel: 'Certificación oficial a nombre de la DREA Ayacucho',
    waChannel: 'docentes',
    isFeatured: true,
    modules: [
      { title: 'Comprensión Lectora y Razonamiento Lógico MINEDU', hours: 50, topics: 'Lectura inferencial, crítica y resolución lógica cronometrada.' },
      { title: 'Casuística Pedagógica por Especialidad', hours: 70, topics: 'Conflicto cognitivo, retroalimentación por descubrimiento y CNEB.' },
      { title: 'Diseño Universal (DUA 3.0) y Enfoque Intercultural', hours: 40, topics: 'Adecuación de sesiones y rúbricas de evaluación formativa.' },
      { title: 'Etapa Descentralizada: Taller Presencial de Clase Modelo', hours: 40, topics: 'Simulación con rúbricas oficiales y entrevista docente.' },
    ],
  },
  {
    id: 'c-02',
    slug: 'quechua-chanka-eib',
    title: 'Quechua Chanka EIB (EDLO / RNDBLO)',
    category: 'docentes',
    categoryLabel: 'Docentes EIB',
    shortSummary: 'Curso asincrónico activo con acceso a clases grabadas, escritura normalizada MINEDU y opción de certificación DREA Ayacucho.',
    bannerUrl: '/assets/cursos/curso_banner_quechua.webp',
    iconUrl: '/assets/icons/vigotsky_icon_quechua_eib.png',
    modality: 'virtual',
    modalityLabel: 'Virtual asincrónico (Clases grabadas)',
    hours: 120,
    startDateLabel: 'Activo — Acceso inmediato a clases grabadas',
    scheduleLabel: 'Asincrónico 24/7 (Clases grabadas + certificación)',
    investmentAmount: 140,
    investmentLabel: 'Consultar tarifa vigente',
    certType: 'convenio_ayni',
    certLabel: 'Certificación oficial a nombre de la DREA Ayacucho (EDLO / RNDBLO)',
    waChannel: 'docentes',
    isFeatured: false,
    modules: [
      { title: 'Gramática Normalizada Quechua Chanka (MINEDU)', hours: 40, topics: 'Uso de 3 vocales, sufijos nominales y verbales sin préstamos.' },
      { title: 'Comprensión y Redacción de Textos Pedagógicos', hours: 40, topics: 'Resolución de exámenes escritos EDLO.' },
      { title: 'Simulador Oral en Vivo', hours: 40, topics: 'Entrevistas en quechua pedagógico y situaciones de aula EIB.' },
    ],
  },
  {
    id: 'c-03',
    slug: 'casuistica-pedagogica-minedu',
    title: 'Casuística Pedagógica MINEDU',
    category: 'docentes',
    categoryLabel: 'Docentes MINEDU',
    shortSummary: 'Domina conflicto cognitivo, retroalimentación por descubrimiento, convivencia escolar y rúbricas CNEB.',
    bannerUrl: '/assets/cursos/curso_banner_casuistica.webp',
    iconUrl: '/assets/icons/vigotsky_icon_casuistica.png',
    modality: 'hibrido',
    modalityLabel: 'Híbrido (Presencial / Virtual)',
    hours: 120,
    startDateLabel: 'Inicio mensual',
    scheduleLabel: 'Jueves y Viernes 7:00 p. m. – 9:30 p. m.',
    investmentAmount: 120,
    investmentLabel: 'S/ 120 regular',
    certType: 'convenio_ayni',
    certLabel: 'Certificación oficial a nombre de la DREA Ayacucho',
    waChannel: 'docentes',
    isFeatured: false,
    modules: [
      { title: 'Principios del CNEB y Enfoque por Competencias', hours: 40, topics: 'Desempeños, capacidades y estándares de aprendizaje.' },
      { title: 'Análisis de Casos Reales MINEDU 2018–2025', hours: 80, topics: 'Discriminación de distractores y sustentación pedagógica.' },
    ],
  },
  {
    id: 'c-04',
    slug: 'dua-ia-educativa',
    title: 'DUA 3.0 e Inteligencia Artificial',
    category: 'docentes',
    categoryLabel: 'Docentes MINEDU',
    shortSummary: 'Aplica Diseño Universal para el Aprendizaje e IA práctica en sesiones de clase y evaluación formativa.',
    bannerUrl: '/assets/cursos/curso_banner_dua_ia.webp',
    iconUrl: '/assets/icons/vigotsky_icon_dua_ia.png',
    modality: 'virtual',
    modalityLabel: 'Virtual en vivo',
    hours: 80,
    startDateLabel: 'Talleres mensuales',
    scheduleLabel: 'Martes y Jueves 7:30 p. m.',
    investmentAmount: 95,
    investmentLabel: 'S/ 95 taller completo',
    certType: 'convenio_ayni',
    certLabel: 'Certificación oficial a nombre de la DREA Ayacucho',
    waChannel: 'docentes',
    isFeatured: false,
    modules: [
      { title: 'Marco DUA 3.0 en el Aula', hours: 40, topics: 'Redes afectivas, de reconocimiento y estratégicas.' },
      { title: 'IA Generativa para Sesiones y Rúbricas', hours: 40, topics: 'Prompts pedagógicos responsables alineados al CNEB.' },
    ],
  },
  {
    id: 'c-05',
    slug: 'taller-clase-modelo',
    title: 'Taller Presencial de Clase Modelo',
    category: 'docentes',
    categoryLabel: 'Docentes MINEDU',
    shortSummary: 'Práctica presencial de 30 horas con retroalimentación directa para la Etapa Descentralizada.',
    bannerUrl: '/assets/cursos/curso_banner_clase_modelo.webp',
    iconUrl: '/assets/icons/vigotsky_icon_presencial.png',
    modality: 'presencial',
    modalityLabel: 'Presencial Sede Huamanga',
    hours: 30,
    startDateLabel: 'Según cronograma MINEDU',
    scheduleLabel: 'Sábados 3:00 p. m. – 7:00 p. m.',
    investmentAmount: 110,
    investmentLabel: 'S/ 110 taller práctico',
    certType: 'convenio_ayni',
    certLabel: 'Certificación oficial a nombre de la DREA Ayacucho',
    waChannel: 'docentes',
    isFeatured: false,
    modules: [
      { title: 'Diseño de Sesión Demostrativa (45 min)', hours: 15, topics: 'Propósito, evidencias e instrumentos de evaluación.' },
      { title: 'Ejecución frente a Jurado Simulado', hours: 15, topics: 'Observación de rúbricas MINEDU y entrevista.' },
    ],
  },
  {
    id: 'c-06',
    slug: 'planificacion-cneb-evaluacion',
    title: 'Planificación CNEB y Evaluación Formativa',
    category: 'docentes',
    categoryLabel: 'Docentes MINEDU',
    shortSummary: 'Domina unidades didácticas, criterios de evaluación y análisis de evidencias en aula.',
    bannerUrl: '/assets/cursos/curso_banner_planificacion.webp',
    iconUrl: '/assets/icons/vigotsky_icon_virtual_classroom.png',
    modality: 'hibrido',
    modalityLabel: 'Híbrido (Presencial / Virtual)',
    hours: 100,
    startDateLabel: 'Inicio mensual',
    scheduleLabel: 'Miércoles y Viernes 7:00 p. m.',
    investmentAmount: 120,
    investmentLabel: 'S/ 120 regular',
    certType: 'convenio_ayni',
    certLabel: 'Certificación oficial a nombre de la DREA Ayacucho',
    waChannel: 'docentes',
    isFeatured: false,
    modules: [
      { title: 'Planificación Anual, Unidades y Proyectos', hours: 50, topics: 'Situaciones significativas contextualizadas a Ayacucho.' },
      { title: 'Instrumentos de Evaluación Formativa', hours: 50, topics: 'Rúbricas, listas de cotejo y retroalimentación escrita.' },
    ],
  },
  {
    id: 'c-07',
    slug: 'preparacion-integral-coar',
    title: 'Preparación Escolar y COAR',
    category: 'coar',
    categoryLabel: 'Escolares COAR',
    shortSummary: 'Exclusivo 6.° de primaria, 1.° y 2.° de secundaria. Ciclo vacacional desde el 4 y 11 de enero, simulacros los sábados y seminarios gratuitos.',
    bannerUrl: '/assets/cursos/curso_banner_coar.webp',
    iconUrl: '/assets/icons/vigotsky_icon_coar_ruta.png',
    modality: 'hibrido',
    modalityLabel: 'Presencial Mañana/Tarde • Virtual Noche',
    hours: 180,
    startDateLabel: 'Ciclo Vacacional: 4 y 11 de Enero',
    scheduleLabel: 'Presencial: 8:00 a. m.–1:00 p. m. y 4:00–7:00 p. m. | Virtual: 7:00–9:00 p. m.',
    investmentAmount: 0,
    investmentLabel: 'Precio por consultar • Simulacros sábados y seminarios gratuitos',
    certType: 'privada',
    certLabel: 'Academia privada independiente (Sin vínculo oficial con MINEDU/COAR)',
    waChannel: 'coar_preu',
    isFeatured: true,
    modules: [
      { title: 'Fase I: Razonamiento Matemático y Comprensión Lectora', hours: 100, topics: 'Habilidad operativa, lógica, lectura crítica y espacial.' },
      { title: 'Simulacros Sábados y Seminarios Gratuitos', hours: 40, topics: 'Evaluaciones cronometradas tipo PUA todos los sábados con reporte.' },
      { title: 'Fase II: Entrevista Personal y Dinámica Grupal', hours: 40, topics: 'Habilidades socioemocionales, oratoria y liderazgo escolar.' },
    ],
  },
  {
    id: 'c-08',
    slug: 'ciclo-preuniversitario-unsch',
    title: 'Ciclo Preuniversitario UNSCH',
    category: 'pre_unsch',
    categoryLabel: 'Pre UNSCH',
    shortSummary: 'Áreas I (Ingenierías y Economía/Contabilidad), II (Letras/Derecho) y III (Biomédicas/Salud) con simulacros sábados y seminarios gratuitos.',
    bannerUrl: '/assets/cursos/curso_banner_pre_unsch.webp',
    iconUrl: '/assets/icons/vigotsky_icon_pre_unsch.png',
    modality: 'hibrido',
    modalityLabel: 'Híbrido (Presencial Huamanga + Virtual)',
    hours: 240,
    startDateLabel: 'Inicio: 4 de Enero',
    scheduleLabel: 'Lunes a Sábado • Simulacros presenciales sábados',
    investmentAmount: 0,
    investmentLabel: 'Precio por consultar (Inicio 4 de Enero)',
    certType: 'privada',
    certLabel: 'Preparación preuniversitaria independiente (Sin vínculo oficial con UNSCH)',
    waChannel: 'coar_preu',
    isFeatured: true,
    modules: [
      { title: 'Aptitud Verbal y Razonamiento Matemático (20 preg.)', hours: 60, topics: 'Comprensión lectora y lógica matemática UNSCH.' },
      { title: 'Conocimientos por Área I, II y III (100 preg.)', hours: 140, topics: 'Matemática, Ciencias, Letras y Biología/Anatomía.' },
      { title: 'Full Simulacros Semanales (900 + 100 pts)', hours: 40, topics: 'Rankings por escuela profesional y solucionario.' },
    ],
  },
  {
    id: 'c-09',
    slug: 'olimpiada-regional-vigotsky',
    title: 'Olimpiada Regional Vigotsky',
    category: 'olimpiadas',
    categoryLabel: 'Olimpiadas',
    shortSummary: 'Certamen regional de Matemática y Comunicación realizado recientemente en Huamanga. Revisa galería de premiación y próximas bases.',
    bannerUrl: '/assets/olimpiada_2026_4k.webp',
    iconUrl: '/assets/icons/vigotsky_icon_olimpiadas.png',
    modality: 'presencial',
    modalityLabel: 'Presencial (Sede Huamanga)',
    hours: 0,
    startDateLabel: 'Edición reciente realizada — Próxima convocatoria',
    scheduleLabel: 'Jornada Regional Sábado',
    investmentAmount: 0,
    investmentLabel: 'Ver bases de participación 2027',
    certType: 'privada',
    certLabel: 'Medallas, gallardetes institucionales y becas Vigotsky',
    waChannel: 'coar_preu',
    isFeatured: true,
    modules: [
      { title: 'Categorías Inicial, Primaria y Secundaria', hours: 4, topics: 'Competencia separada colegios públicos vs privados.' },
      { title: 'Evaluación Matemática y Comunicación', hours: 4, topics: 'Problemas tipo ONEM, CONAMAT y comprensión.' },
    ],
  },
];
