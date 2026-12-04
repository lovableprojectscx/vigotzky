-- Sprint 4: Actualizar rutas de portadas de cursos a formato WebP optimizado (LCP)
UPDATE public.courses
SET banner_url = regexp_replace(banner_url, '\.png$', '.webp')
WHERE banner_url LIKE '/assets/%.png';
