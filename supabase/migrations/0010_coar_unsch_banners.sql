-- ============================================================================
-- Migración 0010: Portadas dedicadas 1200x616 para COAR y Pre UNSCH
-- ============================================================================
-- Reemplaza las rutas provisionales heredadas de cursos docentes por las nuevas
-- portadas .webp generadas con el estudio de banners por capas.

UPDATE public.courses
SET
  banner_url = '/assets/cursos/curso_banner_coar.webp',
  updated_at = timezone('utc', now())
WHERE slug = 'preparacion-integral-coar';

UPDATE public.courses
SET
  banner_url = '/assets/cursos/curso_banner_pre_unsch.webp',
  updated_at = timezone('utc', now())
WHERE slug = 'ciclo-preuniversitario-unsch';
