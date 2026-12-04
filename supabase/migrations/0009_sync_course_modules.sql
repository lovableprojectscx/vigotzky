-- ============================================================
-- 0009_sync_course_modules.sql
-- Sincroniza public.course_modules con los módulos detallados
-- de src/data/catalog.ts para los 9 programas publicados.
-- Inserta nuevos módulos (+100 en module_order), borra los
-- anteriores y normaliza module_order para respetar el trigger
-- prevent_empty_modules_on_published_course() y constraints.
-- ============================================================

DO $$
DECLARE
  v_course_id uuid;
  v_old_ids uuid[];
BEGIN
  -- 1. nombramiento-ebr-2027 (4 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'nombramiento-ebr-2027';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Comprensión Lectora y Razonamiento Lógico MINEDU', 50, 'Lectura inferencial, crítica y resolución lógica cronometrada.'),
      (v_course_id, 102, 'Casuística Pedagógica por Especialidad', 70, 'Conflicto cognitivo, retroalimentación por descubrimiento y CNEB.'),
      (v_course_id, 103, 'Diseño Universal (DUA 3.0) y Enfoque Intercultural', 40, 'Adecuación de sesiones y rúbricas de evaluación formativa.'),
      (v_course_id, 104, 'Etapa Descentralizada: Taller Presencial de Clase Modelo', 40, 'Simulación con rúbricas oficiales y entrevista docente.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;

  -- 2. quechua-chanka-eib (3 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'quechua-chanka-eib';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Gramática Normalizada Quechua Chanka (MINEDU)', 40, 'Uso de 3 vocales, sufijos nominales y verbales sin préstamos.'),
      (v_course_id, 102, 'Comprensión y Redacción de Textos Pedagógicos', 40, 'Resolución de exámenes escritos EDLO.'),
      (v_course_id, 103, 'Simulador Oral en Vivo', 40, 'Entrevistas en quechua pedagógico y situaciones de aula EIB.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;

  -- 3. casuistica-pedagogica-minedu (2 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'casuistica-pedagogica-minedu';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Principios del CNEB y Enfoque por Competencias', 40, 'Desempeños, capacidades y estándares de aprendizaje.'),
      (v_course_id, 102, 'Análisis de Casos Reales MINEDU 2018–2025', 80, 'Discriminación de distractores y sustentación pedagógica.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;

  -- 4. dua-ia-educativa (2 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'dua-ia-educativa';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Marco DUA 3.0 en el Aula', 40, 'Redes afectivas, de reconocimiento y estratégicas.'),
      (v_course_id, 102, 'IA Generativa para Sesiones y Rúbricas', 40, 'Prompts pedagógicos responsables alineados al CNEB.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;

  -- 5. taller-clase-modelo (2 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'taller-clase-modelo';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Diseño de Sesión Demostrativa (45 min)', 15, 'Propósito, evidencias e instrumentos de evaluación.'),
      (v_course_id, 102, 'Ejecución frente a Jurado Simulado', 15, 'Observación de rúbricas MINEDU y entrevista.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;

  -- 6. planificacion-cneb-evaluacion (2 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'planificacion-cneb-evaluacion';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Planificación Anual, Unidades y Proyectos', 50, 'Situaciones significativas contextualizadas a Ayacucho.'),
      (v_course_id, 102, 'Instrumentos de Evaluación Formativa', 50, 'Rúbricas, listas de cotejo y retroalimentación escrita.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;

  -- 7. preparacion-integral-coar (3 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'preparacion-integral-coar';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Fase I: Razonamiento Matemático y Comprensión Lectora', 100, 'Habilidad operativa, lógica, lectura crítica y espacial.'),
      (v_course_id, 102, 'Simulacros Semanales Tipo PUA COAR', 40, 'Evaluaciones cronometradas con reporte para apoderados.'),
      (v_course_id, 103, 'Fase II: Entrevista Personal y Dinámica Grupal', 40, 'Habilidades socioemocionales, oratoria y liderazgo escolar.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;

  -- 8. ciclo-preuniversitario-unsch (3 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'ciclo-preuniversitario-unsch';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Aptitud Verbal y Razonamiento Matemático (20 preg.)', 60, 'Comprensión lectora y lógica matemática UNSCH.'),
      (v_course_id, 102, 'Conocimientos por Área I, II y III (100 preg.)', 140, 'Matemática, Ciencias, Letras y Biología/Anatomía.'),
      (v_course_id, 103, 'Full Simulacros Semanales (900 + 100 pts)', 40, 'Rankings por escuela profesional y solucionario.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;

  -- 9. olimpiada-regional-vigotsky (2 módulos)
  SELECT id INTO v_course_id FROM public.courses WHERE slug = 'olimpiada-regional-vigotsky';
  IF v_course_id IS NOT NULL THEN
    SELECT array_agg(id) INTO v_old_ids FROM public.course_modules WHERE course_id = v_course_id;
    INSERT INTO public.course_modules (course_id, module_order, title, hours, topics) VALUES
      (v_course_id, 101, 'Categorías Inicial, Primaria y Secundaria', 4, 'Competencia separada colegios públicos vs privados.'),
      (v_course_id, 102, 'Evaluación Matemática y Comunicación', 4, 'Problemas tipo ONEM, CONAMAT y comprensión.');
    IF v_old_ids IS NOT NULL THEN DELETE FROM public.course_modules WHERE id = ANY(v_old_ids); END IF;
    UPDATE public.course_modules SET module_order = module_order - 100 WHERE course_id = v_course_id AND module_order >= 101;
  END IF;
END $$;
