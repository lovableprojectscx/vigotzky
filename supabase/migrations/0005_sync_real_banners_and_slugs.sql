-- Sincroniza los 9 cursos semilla con los archivos físicos reales en public/assets/cursos y los slugs canónicos del catálogo

UPDATE public.courses SET
  slug = 'nombramiento-ebr-2027',
  title = 'Nombramiento y Ascenso EBR 2027',
  short_summary = 'Inicial, Primaria y Secundaria. Simulacros cronometrados y resolución de exámenes anteriores en vivo.',
  banner_url = '/assets/cursos/curso_banner_nombramiento.png',
  modality = 'hibrido', hours = 200,
  start_date_label = '18 de Enero 2027 (Referencial)',
  schedule_label = 'Sábados 9:00 a. m. – 1:00 p. m. y Martes 7:00 p. m.',
  investment_amount = 180.00, investment_label = 'S/ 180 regular', promo_label = 'S/ 150 pronto pago',
  cert_type = 'privada', wa_channel = 'docentes', is_featured = true
WHERE sort_order = 1;

UPDATE public.courses SET
  slug = 'quechua-chanka-eib',
  title = 'Quechua Chanka EIB (EDLO / RNDBLO)',
  short_summary = 'Escritura normalizada MINEDU y fluidez oral pedagógica sin préstamos para Ayacucho, Apurímac y Huancavelica.',
  banner_url = '/assets/cursos/curso_banner_quechua.png',
  modality = 'virtual', hours = 120,
  start_date_label = 'Mensual (Consultar turno vigente)',
  schedule_label = 'Lunes y Miércoles 7:30 p. m. – 9:30 p. m.',
  investment_amount = 140.00, investment_label = 'S/ 140 regular', promo_label = NULL,
  cert_type = 'privada', wa_channel = 'docentes', is_featured = false
WHERE sort_order = 2;

UPDATE public.courses SET
  slug = 'casuistica-pedagogica-minedu',
  title = 'Casuística Pedagógica MINEDU',
  short_summary = 'Domina conflicto cognitivo, retroalimentación por descubrimiento, convivencia escolar y rúbricas CNEB.',
  banner_url = '/assets/cursos/curso_banner_casuistica.png',
  modality = 'hibrido', hours = 120,
  start_date_label = 'Inicio mensual',
  schedule_label = 'Jueves y Viernes 7:00 p. m. – 9:30 p. m.',
  investment_amount = 120.00, investment_label = 'S/ 120 regular', promo_label = NULL,
  cert_type = 'privada', wa_channel = 'docentes', is_featured = false
WHERE sort_order = 3;

UPDATE public.courses SET
  slug = 'dua-ia-educativa',
  title = 'DUA 3.0 e Inteligencia Artificial',
  short_summary = 'Aplica Diseño Universal para el Aprendizaje e IA práctica en sesiones de clase y evaluación formativa.',
  banner_url = '/assets/cursos/curso_banner_dua_ia.png',
  modality = 'virtual', hours = 80,
  start_date_label = 'Talleres mensuales',
  schedule_label = 'Martes y Jueves 7:30 p. m.',
  investment_amount = 95.00, investment_label = 'S/ 95 taller completo', promo_label = NULL,
  cert_type = 'privada', wa_channel = 'docentes', is_featured = false
WHERE sort_order = 4;

UPDATE public.courses SET
  slug = 'taller-clase-modelo',
  title = 'Taller Presencial de Clase Modelo',
  short_summary = 'Práctica presencial de 30 horas con retroalimentación directa para la Etapa Descentralizada.',
  banner_url = '/assets/cursos/curso_banner_clase_modelo.png',
  modality = 'presencial', hours = 30,
  start_date_label = 'Según cronograma MINEDU',
  schedule_label = 'Sábados 3:00 p. m. – 7:00 p. m.',
  investment_amount = 110.00, investment_label = 'S/ 110 taller práctico', promo_label = NULL,
  cert_type = 'privada', wa_channel = 'docentes', is_featured = false
WHERE sort_order = 5;

UPDATE public.courses SET
  slug = 'planificacion-cneb-evaluacion',
  title = 'Planificación CNEB y Evaluación Formativa',
  short_summary = 'Domina unidades didácticas, criterios de evaluación y análisis de evidencias en aula.',
  banner_url = '/assets/cursos/curso_banner_planificacion.png',
  modality = 'hibrido', hours = 100,
  start_date_label = 'Inicio mensual',
  schedule_label = 'Miércoles y Viernes 7:00 p. m.',
  investment_amount = 120.00, investment_label = 'S/ 120 regular', promo_label = NULL,
  cert_type = 'privada', wa_channel = 'docentes', is_featured = false
WHERE sort_order = 6;

UPDATE public.courses SET
  slug = 'preparacion-integral-coar',
  title = 'Preparación Escolar y COAR',
  short_summary = '1.° y 2.° de secundaria (colegios públicos). Razonamiento matemático, comprensión lectora y Fase II.',
  banner_url = '/assets/cursos/curso_banner_planificacion.png',
  modality = 'hibrido', hours = 180,
  start_date_label = '11 de Enero 2027 (Referencial)',
  schedule_label = 'Turno Mañana / Tarde • Lunes a Sábado',
  investment_amount = 220.00, investment_label = 'S/ 220 por ciclo', promo_label = 'Simulacro gratis sábados',
  cert_type = 'privada', wa_channel = 'coar_preu', is_featured = true
WHERE sort_order = 7;

UPDATE public.courses SET
  slug = 'ciclo-preuniversitario-unsch',
  title = 'Ciclo Preuniversitario UNSCH',
  short_summary = 'Áreas I (Ingenierías y Economía/Contabilidad), II (Letras/Derecho) y III (Biomédicas/Salud) con simulacros 100p.',
  banner_url = '/assets/cursos/curso_banner_casuistica.png',
  modality = 'hibrido', hours = 240,
  start_date_label = '25 de Enero 2027 (Lanzamiento)',
  schedule_label = 'Lunes a Sábado (Mañana o Tarde)',
  investment_amount = 250.00, investment_label = 'S/ 250 mensual (Lanzamiento)', promo_label = NULL,
  cert_type = 'privada', wa_channel = 'coar_preu', is_featured = true
WHERE sort_order = 8;

UPDATE public.courses SET
  slug = 'olimpiada-regional-vigotsky',
  title = 'Olimpiada Regional Vigotsky 2027',
  short_summary = 'Certamen regional de Matemática y Comunicación para colegios públicos y privados (Inicial, Primaria y Secundaria).',
  banner_url = '/assets/olimpiada_2026_4k.png',
  modality = 'presencial', hours = 0,
  start_date_label = 'Edición 2027 (Fecha por confirmar)',
  schedule_label = 'Jornada Regional Sábado',
  investment_amount = 0.00, investment_label = 'Ver bases de participación 2027', promo_label = NULL,
  cert_type = 'privada', wa_channel = 'coar_preu', is_featured = true
WHERE sort_order = 9;
