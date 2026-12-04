-- Academia de Alto Rendimiento Vigotsky (COT-VIG-2026-01 — Opción Completo)
-- Modelo Relacional Normalizado (1FN / 2FN / 3FN) — PostgreSQL 15+ (Supabase) | America/Lima
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Secuencias atómicas oficiales (sin colisiones bajo concurrencia)
CREATE SEQUENCE IF NOT EXISTS seq_vig_2026 START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS seq_oli_2027 START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS seq_sim_2026 START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS seq_lr_2026  START 1 INCREMENT 1;

-- 2. Control de Administradores (Máx. 2 Slots: Director y Secretaría)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id               uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email            text NOT NULL UNIQUE,
  full_name        text NOT NULL CHECK (char_length(trim(full_name)) >= 3),
  role             text NOT NULL CHECK (role IN ('director', 'secretaria')),
  slot_number      smallint NOT NULL UNIQUE CHECK (slot_number IN (1, 2)),
  is_active        boolean NOT NULL DEFAULT true,
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_slot_role_match CHECK (
    (slot_number = 1 AND role = 'director') OR
    (slot_number = 2 AND role = 'secretaria')
  )
);

CREATE OR REPLACE FUNCTION public.enforce_max_two_admins()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF (SELECT count(*) FROM public.admin_users) >= 2 THEN
    RAISE EXCEPTION 'MAX_ADMIN_SLOTS_REACHED: Solo se permiten 2 administradores autorizados.';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_enforce_max_two_admins ON public.admin_users;
CREATE TRIGGER trg_enforce_max_two_admins BEFORE INSERT ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.enforce_max_two_admins();

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid() AND is_active = true);
$$;

CREATE OR REPLACE FUNCTION public.is_director()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid() AND is_active = true AND role = 'director');
$$;

-- 3. Configuración Institucional Singleton (Header, Footer, Classroom, Libro, Legal)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id                        smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  wa_docentes               text NOT NULL DEFAULT '51999212454' CHECK (wa_docentes ~ '^519\d{8}$'),
  wa_coar_preu              text NOT NULL DEFAULT '51927145041' CHECK (wa_coar_preu ~ '^519\d{8}$'),
  classroom_url             text NOT NULL DEFAULT 'https://classroom.google.com',
  classroom_mode            text NOT NULL DEFAULT 'direct' CHECK (classroom_mode IN ('direct', 'guide')),
  legal_business_name       text NOT NULL DEFAULT '[RAZÓN SOCIAL EXACTA DEL TITULAR]',
  legal_ruc                 text NOT NULL DEFAULT '[POR CONFIRMAR]',
  legal_address             text NOT NULL DEFAULT 'Jr. 28 de Julio 178, 2do Piso — Centro Cultural Turístico "San Cristóbal", Ayacucho 05003',
  rnpdp_codes               text NOT NULL DEFAULT '[POR COMPLETAR TRAS INSCRIPCIÓN SIPDP]',
  claims_notification_email text NOT NULL DEFAULT 'cevigotsky@gmail.com' CHECK (claims_notification_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  updated_at                timestamptz NOT NULL DEFAULT now(),
  updated_by                uuid REFERENCES public.admin_users(id) ON DELETE SET NULL
);

-- 4. Catálogos Normalizados: Categorías de Programas y Sedes/Modalidades (3FN)
CREATE TABLE IF NOT EXISTS public.program_categories (
  code               text PRIMARY KEY CHECK (code IN ('docentes', 'coar', 'pre_unsch', 'olimpiadas')),
  label              text NOT NULL UNIQUE,
  default_wa_channel text NOT NULL CHECK (default_wa_channel IN ('docentes', 'coar_preu')),
  sort_order         smallint NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS public.campuses (
  id        smallint PRIMARY KEY,
  code      text NOT NULL UNIQUE CHECK (code ~ '^[a-z0-9-]+$'),
  label     text NOT NULL UNIQUE,
  modality  text NOT NULL CHECK (modality IN ('presencial', 'virtual', 'hibrido')),
  is_active boolean NOT NULL DEFAULT true
);

-- 5. Cursos / Ciclos / Olimpiadas (CRUD 13B / 13B-2) y Módulos del Temario (1FN)
CREATE TABLE IF NOT EXISTS public.courses (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title             text NOT NULL CHECK (char_length(trim(title)) >= 5),
  category_code     text NOT NULL REFERENCES public.program_categories(code) ON UPDATE CASCADE ON DELETE RESTRICT,
  short_summary     text NOT NULL CHECK (char_length(trim(short_summary)) >= 10),
  banner_url        text,
  modality          text NOT NULL CHECK (modality IN ('presencial', 'virtual', 'hibrido')),
  hours             integer NOT NULL DEFAULT 0 CHECK (hours >= 0),
  start_date_label  text NOT NULL DEFAULT '',
  schedule_label    text NOT NULL DEFAULT '',
  investment_amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (investment_amount >= 0),
  investment_label  text NOT NULL DEFAULT '',
  promo_label       text,
  cert_type         text NOT NULL CHECK (cert_type IN ('privada', 'convenio_ayni')),
  cert_entity       text,
  wa_channel        text NOT NULL CHECK (wa_channel IN ('docentes', 'coar_preu')),
  is_featured       boolean NOT NULL DEFAULT false,
  status            text NOT NULL DEFAULT 'hidden' CHECK (status IN ('published', 'hidden')),
  sort_order        integer NOT NULL DEFAULT 100,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_courses_catalog ON public.courses (status, category_code, sort_order, created_at DESC);

CREATE TABLE IF NOT EXISTS public.course_modules (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id    uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  module_order smallint NOT NULL CHECK (module_order >= 1),
  title        text NOT NULL CHECK (char_length(trim(title)) >= 2),
  hours        integer NOT NULL CHECK (hours >= 1),
  topics       text NOT NULL CHECK (char_length(trim(topics)) >= 2),
  CONSTRAINT uq_course_module_order UNIQUE (course_id, module_order)
);
CREATE INDEX IF NOT EXISTS idx_course_modules_course ON public.course_modules (course_id, module_order);

CREATE OR REPLACE FUNCTION public.enforce_course_publish_requirements()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status = 'published' THEN
    IF NULLIF(trim(NEW.banner_url), '') IS NULL THEN
      RAISE EXCEPTION 'PUBLISH_MISSING_BANNER: Portada 16:9 obligatoria para publicar.';
    END IF;
    IF NEW.hours <= 0 AND NEW.category_code <> 'olimpiadas' THEN
      RAISE EXCEPTION 'PUBLISH_INVALID_HOURS: Horas pedagógicas obligatorias para publicar.';
    END IF;
    IF NULLIF(trim(NEW.investment_label), '') IS NULL OR NEW.investment_label ILIKE '%confirmar%' THEN
      RAISE EXCEPTION 'PUBLISH_MISSING_INVESTMENT: Tarifa transparente obligatoria (Ley 29571).';
    END IF;
    IF NEW.cert_type = 'convenio_ayni' AND NULLIF(trim(NEW.cert_entity), '') IS NULL THEN
      RAISE EXCEPTION 'PUBLISH_MISSING_CERT_ENTITY: Entidad licenciante obligatoria para Convenio AYNI (RVM 215-2021-MINEDU).';
    END IF;
    IF TG_OP = 'UPDATE' AND NOT EXISTS (SELECT 1 FROM public.course_modules m WHERE m.course_id = NEW.id) THEN
      RAISE EXCEPTION 'PUBLISH_MISSING_MODULES: Agrega al menos 1 módulo en el temario antes de publicar.';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_enforce_course_publish ON public.courses;
CREATE TRIGGER trg_enforce_course_publish BEFORE INSERT OR UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.enforce_course_publish_requirements();

CREATE OR REPLACE FUNCTION public.prevent_empty_modules_on_published_course()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.courses c WHERE c.id = OLD.course_id AND c.status = 'published')
     AND NOT EXISTS (SELECT 1 FROM public.course_modules m WHERE m.course_id = OLD.course_id AND m.id <> OLD.id) THEN
    RAISE EXCEPTION 'PUBLISHED_COURSE_NEEDS_MODULE: Un curso publicado debe conservar al menos 1 módulo.';
  END IF;
  RETURN OLD;
END;
$$;
DROP TRIGGER IF EXISTS trg_prevent_empty_modules ON public.course_modules;
CREATE TRIGGER trg_prevent_empty_modules BEFORE DELETE ON public.course_modules
  FOR EACH ROW EXECUTE FUNCTION public.prevent_empty_modules_on_published_course();

-- 6. Apoderados Normalizados (3FN para Pre-Matrículas y Libro de Reclamaciones de Menores)
CREATE TABLE IF NOT EXISTS public.guardians (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name      text NOT NULL CHECK (char_length(trim(full_name)) >= 3),
  doc_type       text NOT NULL DEFAULT 'DNI' CHECK (doc_type IN ('DNI', 'CE')),
  doc_number     text NOT NULL CHECK (char_length(trim(doc_number)) BETWEEN 8 AND 12),
  phone_whatsapp text CHECK (phone_whatsapp IS NULL OR phone_whatsapp ~ '^519\d{8}$'),
  contact_email  text CHECK (contact_email IS NULL OR contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_guardian_doc UNIQUE (doc_type, doc_number)
);

-- 7. Pre-Matrículas, Olimpiada 2027 y Simulacros Presenciales (09 / 13C)
CREATE TABLE IF NOT EXISTS public.registrations (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code               text NOT NULL UNIQUE,
  idempotency_key    uuid NOT NULL UNIQUE,
  type               text NOT NULL CHECK (type IN ('ciclo', 'olimpiada', 'simulacro')),
  course_id          uuid REFERENCES public.courses(id) ON DELETE RESTRICT,
  campus_id          smallint NOT NULL REFERENCES public.campuses(id) ON DELETE RESTRICT,
  program_snapshot   text NOT NULL,
  unsch_area         text CHECK (unsch_area IS NULL OR unsch_area IN ('I', 'II', 'III')),
  participant_name   text NOT NULL CHECK (char_length(trim(participant_name)) >= 3 AND participant_name !~ '\d'),
  dni                char(8) NOT NULL CHECK (dni ~ '^\d{8}$'),
  phone_whatsapp     text NOT NULL CHECK (phone_whatsapp ~ '^519\d{8}$'),
  age_group          text NOT NULL CHECK (age_group IN ('<14', '14-17', '18+')),
  is_minor           boolean GENERATED ALWAYS AS (age_group IN ('<14', '14-17')) STORED,
  guardian_id        uuid REFERENCES public.guardians(id) ON DELETE RESTRICT,
  school_name        text,
  grade_or_level     text,
  privacy_consent    boolean NOT NULL CHECK (privacy_consent = true),
  commercial_consent boolean NOT NULL DEFAULT false,
  consent_at         timestamptz NOT NULL DEFAULT now(),
  consent_ip_hash    text NOT NULL,
  wa_target_channel  text NOT NULL CHECK (wa_target_channel IN ('docentes', 'coar_preu')),
  status             text NOT NULL DEFAULT 'nuevo' CHECK (status IN ('nuevo', 'contactado', 'confirmado', 'archivado')),
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_minor_requires_guardian CHECK (age_group = '18+' OR guardian_id IS NOT NULL),
  CONSTRAINT chk_ciclo_requires_course CHECK (type <> 'ciclo' OR course_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_registrations_admin ON public.registrations (type, status, created_at DESC);

CREATE OR REPLACE FUNCTION public.assign_registration_code()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.type = 'olimpiada' THEN
    NEW.code := '#OLI-2027-' || lpad(nextval('seq_oli_2027')::text, 4, '0');
  ELSIF NEW.type = 'simulacro' THEN
    NEW.code := '#SIM-2026-' || lpad(nextval('seq_sim_2026')::text, 4, '0');
  ELSE
    NEW.code := '#VIG-2026-' || lpad(nextval('seq_vig_2026')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_assign_registration_code ON public.registrations;
CREATE TRIGGER trg_assign_registration_code BEFORE INSERT ON public.registrations
  FOR EACH ROW EXECUTE FUNCTION public.assign_registration_code();

-- 8. Banco y Leads de Mini-Simulacros Normalizado (10A / 10A-R / 13C)
CREATE TABLE IF NOT EXISTS public.simulacro_questions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mode           text NOT NULL CHECK (mode IN ('docentes', 'coar')),
  question_order smallint NOT NULL CHECK (question_order BETWEEN 1 AND 20),
  topic          text NOT NULL,
  prompt         text NOT NULL,
  option_a       text NOT NULL,
  option_b       text NOT NULL,
  option_c       text NOT NULL,
  correct_option char(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C')),
  explanation    text NOT NULL,
  is_active      boolean NOT NULL DEFAULT true,
  CONSTRAINT uq_simulacro_question_order UNIQUE (mode, question_order)
);

CREATE OR REPLACE FUNCTION public.get_simulacro_questions(p_mode text)
RETURNS TABLE (
  id             uuid,
  mode           text,
  question_order smallint,
  topic          text,
  prompt         text,
  option_a       text,
  option_b       text,
  option_c       text
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT q.id, q.mode, q.question_order, q.topic, q.prompt, q.option_a, q.option_b, q.option_c
  FROM public.simulacro_questions q
  WHERE q.mode = p_mode AND q.is_active = true
  ORDER BY q.question_order;
$$;

CREATE TABLE IF NOT EXISTS public.simulacro_leads (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_token      uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  mode               text NOT NULL CHECK (mode IN ('docentes', 'coar')),
  score              smallint NOT NULL CHECK (score BETWEEN 0 AND 5),
  total_questions    smallint NOT NULL DEFAULT 5 CHECK (total_questions = 5),
  lead_name          text,
  phone_whatsapp     text CHECK (phone_whatsapp IS NULL OR phone_whatsapp ~ '^519\d{8}$'),
  is_adult_confirmed boolean NOT NULL DEFAULT false,
  privacy_consent    boolean NOT NULL DEFAULT false,
  commercial_consent boolean NOT NULL DEFAULT false,
  unlocked_at        timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.simulacro_attempt_answers (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id         uuid NOT NULL REFERENCES public.simulacro_leads(id) ON DELETE CASCADE,
  question_id     uuid NOT NULL REFERENCES public.simulacro_questions(id) ON DELETE RESTRICT,
  selected_option char(1) NOT NULL CHECK (selected_option IN ('A', 'B', 'C')),
  is_correct      boolean NOT NULL,
  CONSTRAINT uq_attempt_question UNIQUE (lead_id, question_id)
);

-- Evaluación Server-Side RPC (sin exponer clave de respuestas antes del envío)
CREATE OR REPLACE FUNCTION public.evaluate_simulacro(p_mode text, p_answers jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_lead_id uuid;
  v_token uuid;
  v_score smallint := 0;
  v_details jsonb := '[]'::jsonb;
  q RECORD;
  v_sel char(1);
  v_ok boolean;
BEGIN
  IF p_mode NOT IN ('docentes', 'coar') THEN
    RAISE EXCEPTION 'INVALID_SIMULACRO_MODE';
  END IF;

  INSERT INTO public.simulacro_leads (mode, score, total_questions)
  VALUES (p_mode, 0, 5)
  RETURNING id, attempt_token INTO v_lead_id, v_token;

  FOR q IN
    SELECT id, question_order, topic, correct_option, explanation
    FROM public.simulacro_questions
    WHERE mode = p_mode AND is_active = true
    ORDER BY question_order
    LIMIT 5
  LOOP
    v_sel := upper(coalesce(p_answers ->> q.id::text, 'A'))::char(1);
    IF v_sel NOT IN ('A', 'B', 'C') THEN v_sel := 'A'; END IF;
    v_ok := (v_sel = q.correct_option);
    IF v_ok THEN v_score := v_score + 1; END IF;

    INSERT INTO public.simulacro_attempt_answers (lead_id, question_id, selected_option, is_correct)
    VALUES (v_lead_id, q.id, v_sel, v_ok);

    v_details := v_details || jsonb_build_object(
      'question_id', q.id,
      'question_order', q.question_order,
      'topic', q.topic,
      'selected_option', v_sel,
      'correct_option', q.correct_option,
      'is_correct', v_ok,
      'explanation', q.explanation
    );
  END LOOP;

  UPDATE public.simulacro_leads SET score = v_score WHERE id = v_lead_id;

  RETURN jsonb_build_object(
    'attempt_token', v_token,
    'mode', p_mode,
    'score', v_score,
    'total', 5,
    'details', v_details
  );
END;
$$;

-- 9. Feriados Oficiales Perú + Libro de Reclamaciones Virtual (11 / 13D — Inmutable 2 años)
CREATE TABLE IF NOT EXISTS public.peru_holidays (
  holiday_date date PRIMARY KEY,
  description  text NOT NULL
);

CREATE OR REPLACE FUNCTION public.calculate_business_due_date(start_ts timestamptz, business_days int DEFAULT 15)
RETURNS date LANGUAGE plpgsql STABLE SET search_path = public AS $$
DECLARE
  cur_date date := (start_ts AT TIME ZONE 'America/Lima')::date;
  added    int := 0;
BEGIN
  WHILE added < business_days LOOP
    cur_date := cur_date + 1;
    IF EXTRACT(ISODOW FROM cur_date) BETWEEN 1 AND 5
       AND NOT EXISTS (SELECT 1 FROM public.peru_holidays h WHERE h.holiday_date = cur_date) THEN
      added := added + 1;
    END IF;
  END LOOP;
  RETURN cur_date;
END;
$$;

CREATE TABLE IF NOT EXISTS public.reclamaciones (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_code          text NOT NULL UNIQUE,
  provider_name       text NOT NULL,
  provider_ruc        text NOT NULL,
  provider_address    text NOT NULL,
  consumer_name       text NOT NULL CHECK (char_length(trim(consumer_name)) >= 3),
  consumer_doc_type   text NOT NULL CHECK (consumer_doc_type IN ('DNI', 'CE')),
  consumer_doc_number text NOT NULL CHECK (char_length(trim(consumer_doc_number)) BETWEEN 8 AND 12),
  consumer_address    text NOT NULL,
  consumer_phone      text NOT NULL,
  consumer_email      text NOT NULL CHECK (consumer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  is_minor            boolean NOT NULL DEFAULT false,
  guardian_id         uuid REFERENCES public.guardians(id) ON DELETE RESTRICT,
  item_type           text NOT NULL CHECK (item_type IN ('servicio', 'producto')),
  claimed_amount      numeric(10,2) NOT NULL DEFAULT 0 CHECK (claimed_amount >= 0),
  item_description    text NOT NULL,
  claim_type          text NOT NULL CHECK (claim_type IN ('reclamo', 'queja')),
  incident_detail     text NOT NULL CHECK (char_length(trim(incident_detail)) >= 10),
  consumer_request    text NOT NULL CHECK (char_length(trim(consumer_request)) >= 5),
  status              text NOT NULL DEFAULT 'REGISTRADO' CHECK (status IN ('REGISTRADO', 'EN_PROCESO', 'ATENDIDO')),
  due_date            date NOT NULL,
  provider_response   text,
  responded_at        timestamptz,
  responded_by        uuid REFERENCES public.admin_users(id) ON DELETE RESTRICT,
  initial_pdf_path    text,
  final_pdf_path      text,
  sla_alert_level     smallint NOT NULL DEFAULT 0,
  retention_until     timestamptz NOT NULL DEFAULT (now() + interval '2 years'),
  created_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_claim_minor_guardian CHECK (is_minor = false OR guardian_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_reclamaciones_status_due ON public.reclamaciones (status, due_date ASC);

CREATE OR REPLACE FUNCTION public.init_reclamacion_defaults()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  yr text := to_char(now() AT TIME ZONE 'America/Lima', 'YYYY');
  s RECORD;
BEGIN
  SELECT legal_business_name, legal_ruc, legal_address INTO s FROM public.site_settings WHERE id = 1;
  NEW.provider_name := COALESCE(NULLIF(trim(NEW.provider_name), ''), s.legal_business_name, 'Academia Vigotsky');
  NEW.provider_ruc := COALESCE(NULLIF(trim(NEW.provider_ruc), ''), s.legal_ruc, '[POR CONFIRMAR]');
  NEW.provider_address := COALESCE(NULLIF(trim(NEW.provider_address), ''), s.legal_address, 'Jr. 28 de Julio 178, Ayacucho');
  NEW.claim_code := 'LR-' || yr || '-' || lpad(nextval('seq_lr_2026')::text, 6, '0');
  NEW.due_date := public.calculate_business_due_date(COALESCE(NEW.created_at, now()), 15);
  NEW.retention_until := COALESCE(NEW.created_at, now()) + interval '2 years';
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_init_reclamacion_defaults ON public.reclamaciones;
CREATE TRIGGER trg_init_reclamacion_defaults BEFORE INSERT ON public.reclamaciones
  FOR EACH ROW EXECUTE FUNCTION public.init_reclamacion_defaults();

CREATE OR REPLACE FUNCTION public.prevent_reclamacion_delete()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE_LEGAL_RECORD: Prohibido eliminar hojas del Libro de Reclamaciones (Art. 12 D.S. 011-2011-PCM).';
END;
$$;
DROP TRIGGER IF EXISTS trg_prevent_reclamacion_delete ON public.reclamaciones;
CREATE TRIGGER trg_prevent_reclamacion_delete BEFORE DELETE ON public.reclamaciones
  FOR EACH ROW EXECUTE FUNCTION public.prevent_reclamacion_delete();

CREATE OR REPLACE FUNCTION public.lock_consumer_fields_on_update()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.claim_code IS DISTINCT FROM NEW.claim_code
     OR OLD.consumer_name IS DISTINCT FROM NEW.consumer_name
     OR OLD.consumer_doc_number IS DISTINCT FROM NEW.consumer_doc_number
     OR OLD.incident_detail IS DISTINCT FROM NEW.incident_detail
     OR OLD.consumer_request IS DISTINCT FROM NEW.consumer_request
     OR OLD.due_date IS DISTINCT FROM NEW.due_date THEN
    RAISE EXCEPTION 'IMMUTABLE_CONSUMER_DATA: Prohibido alterar hechos o datos del consumidor.';
  END IF;
  IF OLD.status = 'ATENDIDO' AND OLD.provider_response IS DISTINCT FROM NEW.provider_response THEN
    RAISE EXCEPTION 'RESPONSE_ALREADY_FINALIZED: La respuesta formal ya fue emitida.';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_lock_consumer_fields_on_update ON public.reclamaciones;
CREATE TRIGGER trg_lock_consumer_fields_on_update BEFORE UPDATE ON public.reclamaciones
  FOR EACH ROW EXECUTE FUNCTION public.lock_consumer_fields_on_update();

CREATE TABLE IF NOT EXISTS public.reclamacion_audit_logs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reclamacion_id uuid NOT NULL REFERENCES public.reclamaciones(id) ON DELETE RESTRICT,
  event_type     text NOT NULL CHECK (event_type IN ('CREATED', 'EMAIL_CONSUMER_SENT', 'EMAIL_PROVIDER_SENT', 'SLA_REMINDER', 'IN_PROGRESS', 'RESPONDED', 'PDF_DOWNLOADED')),
  actor          text NOT NULL,
  metadata       jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'APPEND_ONLY_AUDIT_LOG: Los logs legales no se pueden editar ni eliminar.';
END;
$$;
DROP TRIGGER IF EXISTS trg_prevent_audit_log_mutation ON public.reclamacion_audit_logs;
CREATE TRIGGER trg_prevent_audit_log_mutation BEFORE UPDATE OR DELETE ON public.reclamacion_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();

-- 10. Recursos Públicos Descargables (10B / 10A-R / 12) + Contador Atómico
CREATE TABLE IF NOT EXISTS public.resources (
  slug           text PRIMARY KEY CHECK (slug ~ '^[a-z0-9-]+$'),
  title          text NOT NULL,
  description    text NOT NULL DEFAULT '',
  storage_path   text NOT NULL,
  download_count bigint NOT NULL DEFAULT 0,
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.increment_resource_download(p_slug text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_path text;
BEGIN
  UPDATE public.resources SET download_count = download_count + 1, updated_at = now()
  WHERE slug = p_slug RETURNING storage_path INTO v_path;
  RETURN v_path;
END;
$$;

-- 11. Seguridad Row-Level Security (RLS)
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulacro_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulacro_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulacro_attempt_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peru_holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reclamaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reclamacion_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS admin_users_read ON public.admin_users;
CREATE POLICY admin_users_read ON public.admin_users FOR SELECT USING (public.is_admin());
DROP POLICY IF EXISTS admin_users_manage ON public.admin_users;
CREATE POLICY admin_users_manage ON public.admin_users FOR ALL USING (public.is_director()) WITH CHECK (public.is_director());

DROP POLICY IF EXISTS settings_public_read ON public.site_settings;
CREATE POLICY settings_public_read ON public.site_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS settings_director_edit ON public.site_settings;
CREATE POLICY settings_director_edit ON public.site_settings FOR UPDATE USING (public.is_director()) WITH CHECK (public.is_director());

DROP POLICY IF EXISTS categories_public_read ON public.program_categories;
CREATE POLICY categories_public_read ON public.program_categories FOR SELECT USING (true);

DROP POLICY IF EXISTS campuses_public_read ON public.campuses;
CREATE POLICY campuses_public_read ON public.campuses FOR SELECT USING (is_active = true OR public.is_admin());
DROP POLICY IF EXISTS campuses_director_write ON public.campuses;
CREATE POLICY campuses_director_write ON public.campuses FOR ALL USING (public.is_director()) WITH CHECK (public.is_director());

DROP POLICY IF EXISTS courses_public_read ON public.courses;
CREATE POLICY courses_public_read ON public.courses FOR SELECT USING (status = 'published' OR public.is_admin());
DROP POLICY IF EXISTS courses_admin_write ON public.courses;
CREATE POLICY courses_admin_write ON public.courses FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS course_modules_public_read ON public.course_modules;
CREATE POLICY course_modules_public_read ON public.course_modules FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_id AND (c.status = 'published' OR public.is_admin())));
DROP POLICY IF EXISTS course_modules_admin_write ON public.course_modules;
CREATE POLICY course_modules_admin_write ON public.course_modules FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS guardians_admin_read ON public.guardians;
CREATE POLICY guardians_admin_read ON public.guardians FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS registrations_admin_read ON public.registrations;
CREATE POLICY registrations_admin_read ON public.registrations FOR SELECT USING (public.is_admin());
DROP POLICY IF EXISTS registrations_admin_update ON public.registrations;
CREATE POLICY registrations_admin_update ON public.registrations FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS simulacro_questions_admin_read ON public.simulacro_questions;
CREATE POLICY simulacro_questions_admin_read ON public.simulacro_questions FOR SELECT USING (public.is_admin());
DROP POLICY IF EXISTS simulacro_questions_admin_write ON public.simulacro_questions;
CREATE POLICY simulacro_questions_admin_write ON public.simulacro_questions FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS leads_admin_read ON public.simulacro_leads;
CREATE POLICY leads_admin_read ON public.simulacro_leads FOR SELECT USING (public.is_admin());
DROP POLICY IF EXISTS attempt_answers_admin_read ON public.simulacro_attempt_answers;
CREATE POLICY attempt_answers_admin_read ON public.simulacro_attempt_answers FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS holidays_read ON public.peru_holidays;
CREATE POLICY holidays_read ON public.peru_holidays FOR SELECT USING (true);

DROP POLICY IF EXISTS resources_read ON public.resources;
CREATE POLICY resources_read ON public.resources FOR SELECT USING (true);
DROP POLICY IF EXISTS resources_admin_write ON public.resources;
CREATE POLICY resources_admin_write ON public.resources FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS reclamaciones_admin_select ON public.reclamaciones;
CREATE POLICY reclamaciones_admin_select ON public.reclamaciones FOR SELECT USING (public.is_admin());
DROP POLICY IF EXISTS reclamaciones_admin_update ON public.reclamaciones;
CREATE POLICY reclamaciones_admin_update ON public.reclamaciones FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS audit_logs_admin_select ON public.reclamacion_audit_logs;
CREATE POLICY audit_logs_admin_select ON public.reclamacion_audit_logs FOR SELECT USING (public.is_admin());

-- Permisos RPC pública sin clave de respuestas
GRANT EXECUTE ON FUNCTION public.get_simulacro_questions(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.evaluate_simulacro(text, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_resource_download(text) TO anon, authenticated;

-- 12. Storage Buckets y Políticas de Objetos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('public-assets', 'public-assets', true, 2097152, ARRAY['image/webp', 'image/jpeg', 'image/png', 'application/pdf']),
  ('reclamaciones-pdfs', 'reclamaciones-pdfs', false, 5242880, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS public_assets_read ON storage.objects;
CREATE POLICY public_assets_read ON storage.objects FOR SELECT
  USING (bucket_id = 'public-assets');

DROP POLICY IF EXISTS public_assets_admin_insert ON storage.objects;
CREATE POLICY public_assets_admin_insert ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'public-assets' AND public.is_admin());

DROP POLICY IF EXISTS public_assets_admin_update ON storage.objects;
CREATE POLICY public_assets_admin_update ON storage.objects FOR UPDATE
  USING (bucket_id = 'public-assets' AND public.is_admin());

DROP POLICY IF EXISTS public_assets_admin_delete ON storage.objects;
CREATE POLICY public_assets_admin_delete ON storage.objects FOR DELETE
  USING (bucket_id = 'public-assets' AND public.is_admin());

DROP POLICY IF EXISTS reclamaciones_pdfs_admin_read ON storage.objects;
CREATE POLICY reclamaciones_pdfs_admin_read ON storage.objects FOR SELECT
  USING (bucket_id = 'reclamaciones-pdfs' AND public.is_admin());
