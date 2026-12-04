-- Índices de cobertura para todas las claves foráneas (Performance Advisor Supabase)
CREATE INDEX IF NOT EXISTS idx_courses_category_code ON public.courses (category_code);
CREATE INDEX IF NOT EXISTS idx_reclamacion_audit_logs_claim_id ON public.reclamacion_audit_logs (reclamacion_id);
CREATE INDEX IF NOT EXISTS idx_reclamaciones_guardian_id ON public.reclamaciones (guardian_id);
CREATE INDEX IF NOT EXISTS idx_reclamaciones_responded_by ON public.reclamaciones (responded_by);
CREATE INDEX IF NOT EXISTS idx_registrations_campus_id ON public.registrations (campus_id);
CREATE INDEX IF NOT EXISTS idx_registrations_course_id ON public.registrations (course_id);
CREATE INDEX IF NOT EXISTS idx_registrations_guardian_id ON public.registrations (guardian_id);
CREATE INDEX IF NOT EXISTS idx_simulacro_attempt_question_id ON public.simulacro_attempt_answers (question_id);
CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by ON public.site_settings (updated_by);
