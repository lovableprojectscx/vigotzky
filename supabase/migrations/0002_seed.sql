-- Datos Iniciales Oficiales Academia Vigotsky (3FN)

-- 1. Configuración Singleton
INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 2. Categorías de Programas (4 Líneas)
INSERT INTO public.program_categories (code, label, default_wa_channel, sort_order) VALUES
  ('docentes',   'Capacitaciones Docentes', 'docentes', 1),
  ('coar',       'Escolares y COAR',        'coar_preu', 2),
  ('pre_unsch',  'Pre UNSCH',               'coar_preu', 3),
  ('olimpiadas', 'Olimpiadas',              'coar_preu', 4)
ON CONFLICT (code) DO NOTHING;

-- 3. Modalidades y Sedes Oficiales (Sin Huanta para evitar homonimia con Vigotsky 816 S.A.C.)
INSERT INTO public.campuses (id, code, label, modality, is_active) VALUES
  (1, 'presencial-huamanga', 'Presencial Sede Huamanga (Jr. 28 de Julio 178)', 'presencial', true),
  (2, 'virtual-vivo',        'Virtual en vivo (Google Classroom + Meet)',      'virtual',    true),
  (3, 'hibrido-huamanga',    'Híbrido (Huamanga + Virtual en vivo)',          'hibrido',    true)
ON CONFLICT (id) DO NOTHING;

-- 4. Feriados Oficiales Perú 2026–2027 (para SLA exacto de 15 días hábiles INDECOPI)
INSERT INTO public.peru_holidays (holiday_date, description) VALUES
  ('2026-01-01', 'Año Nuevo'),
  ('2026-04-02', 'Jueves Santo'),
  ('2026-04-03', 'Viernes Santo'),
  ('2026-05-01', 'Día del Trabajo'),
  ('2026-06-07', 'Batalla de Arica y Día de la Bandera'),
  ('2026-06-29', 'San Pedro y San Pablo'),
  ('2026-07-23', 'Día de la Fuerza Aérea del Perú'),
  ('2026-07-28', 'Fiestas Patrias'),
  ('2026-07-29', 'Fiestas Patrias'),
  ('2026-08-06', 'Batalla de Junín'),
  ('2026-08-30', 'Santa Rosa de Lima'),
  ('2026-10-08', 'Combate de Angamos'),
  ('2026-11-01', 'Día de Todos los Santos'),
  ('2026-12-08', 'Inmaculada Concepción'),
  ('2026-12-09', 'Batalla de Ayacucho'),
  ('2026-12-25', 'Navidad'),
  ('2027-01-01', 'Año Nuevo'),
  ('2027-03-25', 'Jueves Santo'),
  ('2027-03-26', 'Viernes Santo'),
  ('2027-05-01', 'Día del Trabajo'),
  ('2027-06-07', 'Batalla de Arica y Día de la Bandera'),
  ('2027-06-29', 'San Pedro y San Pablo'),
  ('2027-07-23', 'Día de la Fuerza Aérea del Perú'),
  ('2027-07-28', 'Fiestas Patrias'),
  ('2027-07-29', 'Fiestas Patrias'),
  ('2027-08-06', 'Batalla de Junín'),
  ('2027-08-30', 'Santa Rosa de Lima'),
  ('2027-10-08', 'Combate de Angamos'),
  ('2027-11-01', 'Día de Todos los Santos'),
  ('2027-12-08', 'Inmaculada Concepción'),
  ('2027-12-09', 'Batalla de Ayacucho'),
  ('2027-12-25', 'Navidad')
ON CONFLICT (holiday_date) DO NOTHING;

-- 5. Catálogo de 9 Programas (insertados como borrador -> módulos -> publicación verificada por trigger)
INSERT INTO public.courses (
  slug, title, category_code, short_summary, banner_url, modality, hours,
  start_date_label, schedule_label, investment_amount, investment_label, promo_label,
  cert_type, wa_channel, is_featured, status, sort_order
) VALUES
  ('nombramiento-ebr-2027', 'Nombramiento y Ascenso Docente EBR 2027', 'docentes', 'Comprensión lectora, razonamiento lógico y conocimientos pedagógicos con simulacros tipo MINEDU.', '/assets/cursos/curso_nombramiento_ebr.png', 'hibrido', 200, 'Inicio: 12 Enero', 'Lun a Vie 7:00 pm - 9:30 pm', 180.00, 'S/ 180 regular', 'S/ 150 pronto pago', 'privada', 'docentes', true, 'hidden', 1),
  ('quechua-chanka-eib', 'Quechua Chanka EIB — Certificación Básica e Intermedia', 'docentes', 'Dominio oral y escrito normalizado (trivocálico a, i, u) para evaluación EIB y atención en aula.', '/assets/cursos/curso_quechua_eib.png', 'virtual', 120, 'Inicio: 15 Enero', 'Mar y Jue 7:00 pm - 9:00 pm', 120.00, 'S/ 120 mensual', NULL, 'privada', 'docentes', true, 'hidden', 2),
  ('clase-modelo-rubricas', 'Clase Modelo y Rúbricas de Desempeño Docente', 'docentes', 'Taller práctico presencial en Ayacucho de ejecución de sesión, retroalimentación por descubrimiento y clima.', '/assets/cursos/curso_clase_modelo.png', 'presencial', 60, 'Inicio: 20 Enero', 'Sábados 9:00 am - 1:00 pm', 140.00, 'S/ 140 único', NULL, 'privada', 'docentes', false, 'hidden', 3),
  ('planificacion-cneb', 'Planificación Curricular Anual, Unidades y Sesiones CNEB', 'docentes', 'Diseño de experiencias de aprendizaje, propósito, criterios de evaluación e instrumentos formativos.', '/assets/cursos/curso_planificacion_cneb.png', 'virtual', 90, 'Inicio: 22 Enero', 'Lun y Mié 7:00 pm - 9:00 pm', 110.00, 'S/ 110 único', NULL, 'privada', 'docentes', false, 'hidden', 4),
  ('inclusion-dua-ia', 'Inclusión Educativa, DUA 3.0 y Herramientas IA', 'docentes', 'Ajustes razonables, diseño universal y prompts éticos de IA para adaptar fichas y sesiones reales.', '/assets/cursos/curso_dua_ia.png', 'virtual', 100, 'Inicio: 26 Enero', 'Sábados 4:00 pm - 7:30 pm', 130.00, 'S/ 130 único', NULL, 'privada', 'docentes', false, 'hidden', 5),
  ('casuistica-ebr-inicial-primaria', 'Casuística por Niveles (Inicial, Primaria y Secundaria)', 'docentes', 'Banco comentado de casos MINEDU por especialidad, conflicto cognitivo y evaluación formativa.', '/assets/cursos/curso_casuistica_ebr.png', 'virtual', 120, 'Inicio: 28 Enero', 'Domingos 9:00 am - 1:00 pm', 135.00, 'S/ 135 único', NULL, 'privada', 'docentes', false, 'hidden', 6),
  ('preparacion-integral-coar', 'Ciclo Escolar COAR Ayacucho (1ro y 2do Secundaria)', 'coar', 'Razonamiento lógico-matemático, comprensión lectora, autoconocimiento y entrevista personal Fase I y II.', '/assets/cursos/curso_coar.png', 'hibrido', 180, 'Inicio: Verano 2027', 'Lun a Vie Mañana / Tarde', 160.00, 'S/ 160 mensual', 'Simulacro gratis sábados', 'privada', 'coar_preu', true, 'hidden', 7),
  ('ciclo-preuniversitario-unsch', 'Ciclo Preuniversitario UNSCH (Áreas I, II y III)', 'pre_unsch', 'Preparación intensiva alineada al prospecto UNSCH con simulacros semanales tipo admisión y solucionario.', '/assets/cursos/curso_pre_unsch.png', 'presencial', 240, 'Inicio: Verano 2027', 'Lun a Sáb 8:00 am - 1:00 pm', 220.00, 'S/ 220 mensual', NULL, 'privada', 'coar_preu', true, 'hidden', 8),
  ('olimpiada-regional-vigotsky', 'Olimpiada Regional Vigotsky 2027 — Ciencia y Talento', 'olimpiadas', 'Concurso regional abierto para escolares de Ayacucho. Bases oficiales, inscripción por apoderado y premiación.', '/assets/cursos/curso_olimpiada_2027.png', 'presencial', 0, 'Edición 2027', 'Domingos / Jornada Única', 0.00, 'Gratuito / Bases oficiales', NULL, 'privada', 'coar_preu', true, 'hidden', 9)
ON CONFLICT (slug) DO NOTHING;

-- Insertar módulos 1FN por cada curso si aún no tiene módulos
INSERT INTO public.course_modules (course_id, module_order, title, hours, topics)
SELECT c.id, 1, 'Fundamentos y Diagnóstico Inicial', GREATEST(c.hours / 2, 10), 'Marco normativo vigente, evaluación diagnóstica y casos base.'
FROM public.courses c
WHERE NOT EXISTS (SELECT 1 FROM public.course_modules m WHERE m.course_id = c.id);

INSERT INTO public.course_modules (course_id, module_order, title, hours, topics)
SELECT c.id, 2, 'Práctica Guiada y Simulacros Comentados', GREATEST(c.hours / 2, 10), 'Resolución intensiva con rúbricas, banco de ítems y retroalimentación.'
FROM public.courses c
WHERE (SELECT count(*) FROM public.course_modules m WHERE m.course_id = c.id) = 1;

-- Publicar los 9 cursos una vez garantizados sus módulos y reglas RVM/Ley 29571
UPDATE public.courses SET status = 'published' WHERE status = 'hidden';

-- 6. Banco Real de Mini-Simulacros (5 Docentes + 5 COAR)
INSERT INTO public.simulacro_questions (mode, question_order, topic, prompt, option_a, option_b, option_c, correct_option, explanation) VALUES
  ('docentes', 1, 'Retroalimentación CNEB', 'Un estudiante resuelve un problema usando otro método y comete un error de signo. ¿Qué acción promueve retroalimentación por descubrimiento?', 'Indicarle directamente dónde está el error y copiarle el método correcto.', 'Pedirle que explique su razonamiento paso a paso y formular preguntas guía.', 'Felicitarlo sin corregir el signo para no frustrarlo.', 'B', 'Las rúbricas MINEDU priorizan la reflexión guiada por el docente para que el estudiante descubra su error.'),
  ('docentes', 2, 'Conflicto Cognitivo', '¿Qué caracteriza mejor una situación que genera conflicto cognitivo en aula?', 'Desafiar saberes previos con un caso que el conocimiento actual no explica del todo.', 'Aplicar un examen escrito sin previo aviso.', 'Repetir definiciones de memoria antes de leer.', 'A', 'El conflicto cognitivo surge cuando una situación retadora cuestiona las hipótesis iniciales del estudiante.'),
  ('docentes', 3, 'Quechua Chanka EIB', 'En escritura normalizada oficial MINEDU para Quechua Chanka, ¿cuántas vocales se utilizan?', 'Cinco vocales (a, e, i, o, u).', 'Tres vocales (a, i, u).', 'Cuatro vocales (a, e, i, u).', 'B', 'El sistema trivocálico normalizado oficial del Quechua Chanka emplea únicamente a, i, u.'),
  ('docentes', 4, 'Evaluación Formativa', '¿Para qué sirven principalmente los criterios de evaluación compartidos al inicio de la sesión?', 'Para que los estudiantes conozcan qué se espera de su desempeño y puedan autorregularse.', 'Solo para llenar el registro auxiliar a fin de bimestre.', 'Para reducir la participación en clase.', 'A', 'Compartir criterios brinda autonomía y orienta la autoevaluación y coevaluación.'),
  ('docentes', 5, 'DUA 3.0', 'El Diseño Universal para el Aprendizaje (DUA) plantea principalmente:', 'Un único formato rígido de ficha para todo el salón.', 'Múltiples formas de representación, acción/expresión y compromiso desde la planificación.', 'Separar a estudiantes con distintos ritmos fuera del aula.', 'B', 'DUA elimina barreras ofreciendo múltiples medios de acceso y expresión.'),
  ('coar', 1, 'Razonamiento Lógico', 'Si hoy es viernes, ¿qué día de la semana será dentro de 17 días?', 'Domingo', 'Lunes', 'Martes', 'B', '17 = 2×7 + 3; tres días después de viernes es lunes.'),
  ('coar', 2, 'Comprensión Lectora', 'En un texto argumentativo, la tesis representa:', 'La postura central que el autor defiende con razones.', 'Un ejemplo secundario al final.', 'La bibliografía citada.', 'A', 'La tesis sintetiza la postura defendida por el autor.'),
  ('coar', 3, 'Razonamiento Matemático', 'En una proporción directa, si 4 cuadernos cuestan S/ 28, ¿cuánto costarán 7 cuadernos?', 'S/ 42', 'S/ 49', 'S/ 56', 'B', 'Precio unitario S/ 7 × 7 cuadernos = S/ 49.'),
  ('coar', 4, 'Criterio Fluidez Verbal', '¿Cuál es el sinónimo más preciso de "PERSEVERANTE" en un contexto académico?', 'Constante', 'Esporádico', 'Indiferente', 'A', 'Perseverante equivale a constante y firme en un propósito.'),
  ('coar', 5, 'Habilidades Socioemocionales', 'En la entrevista personal COAR, ante un desacuerdo en equipo escolar, se valora principalmente:', 'Imponer tu idea sin escuchar.', 'Escuchar activamente, proponer acuerdos y asumir responsabilidades compartidas.', 'Evitar participar.', 'B', 'El perfil COAR evalúa liderazgo colaborativo, empatía y comunicación asertiva.')
ON CONFLICT (mode, question_order) DO NOTHING;

-- 7. Recursos Públicos Descargables (10B / 10A-R / 12)
INSERT INTO public.resources (slug, title, description, storage_path) VALUES
  ('temario-unsch', 'Temario Oficial de Admisión UNSCH (Áreas I, II y III)', 'Distribución completa de asignaturas, preguntas y pesos del examen UNSCH.', 'recursos/temario-unsch.pdf'),
  ('bases-olimpiada-2027', 'Bases Oficiales Olimpiada Regional Vigotsky 2027', 'Reglamento, categorías escolares, sedes, fechas y requisitos de apoderado.', 'recursos/bases-olimpiada-2027.pdf'),
  ('solucionario-docentes', 'Solucionario Comentado Mini-Simulacro Docente MINEDU', 'Claves y sustentación pedagógica según rúbricas CNEB.', 'recursos/solucionario-docentes.pdf'),
  ('solucionario-coar', 'Solucionario Comentado Mini-Simulacro Escolar COAR', 'Claves paso a paso de Razonamiento y Comprensión Lectora COAR.', 'recursos/solucionario-coar.pdf'),
  ('autorizacion-menores', 'Formato de Autorización Parental de Imagen (Ley N.° 29733)', 'Documento imprimible de consentimiento expreso para padres y apoderados.', 'recursos/autorizacion-menores-vigotsky.pdf')
ON CONFLICT (slug) DO NOTHING;
