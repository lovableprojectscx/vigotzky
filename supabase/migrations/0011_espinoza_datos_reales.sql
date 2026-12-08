-- ============================================================================
-- Migración 0011: Datos reales confirmados con Prof. Jorge Espinoza
-- ============================================================================

-- 1) Certificación oficial DREA Ayacucho en las capacitaciones docentes + XII Seminario Taller
UPDATE public.courses
SET
  title = 'Nombramiento y Ascenso EBR 2027 — XII Seminario Taller',
  short_summary = 'Inicial, Primaria y Secundaria. Decimosegundo Seminario Taller (12 años de trayectoria) con simulacros cronometrados.',
  start_date_label = 'XII Seminario Taller (Horas finales por confirmar)',
  cert_type = 'convenio_ayni',
  cert_entity = 'DREA Ayacucho',
  updated_at = timezone('utc', now())
WHERE slug = 'nombramiento-ebr-2027';

UPDATE public.courses
SET
  short_summary = 'Curso asincrónico activo con acceso a clases grabadas, escritura normalizada MINEDU y certificación DREA Ayacucho.',
  start_date_label = 'Activo — Acceso inmediato a clases grabadas',
  schedule_label = 'Asincrónico 24/7 (Clases grabadas + certificación)',
  investment_label = 'Consultar tarifa vigente',
  cert_type = 'convenio_ayni',
  cert_entity = 'DREA Ayacucho',
  updated_at = timezone('utc', now())
WHERE slug = 'quechua-chanka-eib';

UPDATE public.courses
SET
  cert_type = 'convenio_ayni',
  cert_entity = 'DREA Ayacucho',
  updated_at = timezone('utc', now())
WHERE category_code = 'docentes'
  AND slug NOT IN ('nombramiento-ebr-2027', 'quechua-chanka-eib');

-- 2) COAR: Exclusivo 6.° primaria, 1.° y 2.° secundaria; vacacional 4 y 11 de enero; 3 turnos y precio por consultar
UPDATE public.courses
SET
  short_summary = 'Exclusivo 6.° de primaria, 1.° y 2.° de secundaria. Ciclo vacacional desde el 4 y 11 de enero, simulacros sábados y seminarios gratuitos.',
  start_date_label = 'Ciclo Vacacional: 4 y 11 de Enero',
  schedule_label = 'Presencial: 8:00 a. m.–1:00 p. m. y 4:00–7:00 p. m. | Virtual: 7:00–9:00 p. m.',
  investment_amount = 0,
  investment_label = 'Precio por consultar • Simulacros sábados y seminarios gratuitos',
  updated_at = timezone('utc', now())
WHERE slug = 'preparacion-integral-coar';

-- 3) Preuniversitario UNSCH: Inicio 4 de enero y simulacros sábados/seminarios gratuitos
UPDATE public.courses
SET
  short_summary = 'Áreas I (Ingenierías y Economía/Contabilidad), II (Letras/Derecho) y III (Biomédicas/Salud) con simulacros sábados y seminarios gratuitos.',
  start_date_label = 'Inicio: 4 de Enero',
  schedule_label = 'Lunes a Sábado • Simulacros presenciales sábados',
  investment_amount = 0,
  investment_label = 'Precio por consultar (Inicio 4 de Enero)',
  updated_at = timezone('utc', now())
WHERE slug = 'ciclo-preuniversitario-unsch';

-- 4) Olimpiada Regional Vigotsky: edición reciente realizada
UPDATE public.courses
SET
  title = 'Olimpiada Regional Vigotsky',
  short_summary = 'Certamen regional de Matemática y Comunicación realizado recientemente en Huamanga. Revisa galería de premiación y próximas bases.',
  start_date_label = 'Edición reciente realizada — Próxima convocatoria',
  updated_at = timezone('utc', now())
WHERE slug = 'olimpiada-regional-vigotsky';
