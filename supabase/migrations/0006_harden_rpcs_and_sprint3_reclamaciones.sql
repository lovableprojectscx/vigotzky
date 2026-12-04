-- Sprint 2 Hardening + Sprint 3 RPCs (P0 Auditoría Técnica + Libro de Reclamaciones + Inmutabilidad Total)

-- 1. Hardening de guardians e idempotencia en register_participant
--    Evita sobrescritura anónima (IDOR) de full_name/teléfono cuando un DNI de apoderado ya existe,
--    rechaza campus inválido en vez de forzar campus_id = 1, y valida guardian_phone.
CREATE OR REPLACE FUNCTION public.register_participant(
  p_idempotency_key    uuid,
  p_type               text,
  p_course_slug        text DEFAULT NULL,
  p_campus_code        text DEFAULT 'presencial-huamanga',
  p_unsch_area         text DEFAULT NULL,
  p_participant_name   text DEFAULT '',
  p_dni                text DEFAULT '',
  p_phone_whatsapp     text DEFAULT '',
  p_age_group          text DEFAULT '18+',
  p_guardian_name      text DEFAULT NULL,
  p_guardian_dni       text DEFAULT NULL,
  p_guardian_phone     text DEFAULT NULL,
  p_school_name        text DEFAULT NULL,
  p_grade_or_level     text DEFAULT NULL,
  p_privacy_consent    boolean DEFAULT false,
  p_commercial_consent boolean DEFAULT false
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_existing      RECORD;
  v_course_id     uuid := NULL;
  v_program_label text;
  v_wa_channel    text := 'coar_preu';
  v_campus_id     smallint;
  v_guardian_id   uuid := NULL;
  v_phone_norm    text;
  v_g_phone_norm  text := NULL;
  v_new_id        uuid;
  v_new_code      text;
BEGIN
  IF p_privacy_consent IS NOT TRUE THEN
    RAISE EXCEPTION 'PRIVACY_CONSENT_REQUIRED';
  END IF;

  SELECT id, code, wa_target_channel, program_snapshot
  INTO v_existing
  FROM public.registrations
  WHERE idempotency_key = p_idempotency_key;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'id', v_existing.id,
      'code', v_existing.code,
      'wa_target_channel', v_existing.wa_target_channel,
      'program_label', v_existing.program_snapshot,
      'already_existed', true
    );
  END IF;

  IF p_type NOT IN ('ciclo', 'olimpiada', 'simulacro') THEN
    RAISE EXCEPTION 'INVALID_REGISTRATION_TYPE';
  END IF;

  v_phone_norm := regexp_replace(trim(p_phone_whatsapp), '\D', '', 'g');
  IF v_phone_norm ~ '^9\d{8}$' THEN
    v_phone_norm := '51' || v_phone_norm;
  END IF;
  IF v_phone_norm !~ '^519\d{8}$' THEN
    RAISE EXCEPTION 'INVALID_WHATSAPP_PHONE';
  END IF;

  IF NULLIF(trim(coalesce(p_guardian_phone, '')), '') IS NOT NULL THEN
    v_g_phone_norm := regexp_replace(trim(p_guardian_phone), '\D', '', 'g');
    IF v_g_phone_norm ~ '^9\d{8}$' THEN
      v_g_phone_norm := '51' || v_g_phone_norm;
    END IF;
    IF v_g_phone_norm !~ '^519\d{8}$' THEN
      RAISE EXCEPTION 'INVALID_GUARDIAN_WHATSAPP_PHONE';
    END IF;
  END IF;

  IF p_type = 'ciclo' THEN
    SELECT id, title, wa_channel
    INTO v_course_id, v_program_label, v_wa_channel
    FROM public.courses
    WHERE slug = p_course_slug AND status = 'published';

    IF v_course_id IS NULL THEN
      RAISE EXCEPTION 'COURSE_NOT_FOUND_OR_HIDDEN';
    END IF;
  ELSIF p_type = 'olimpiada' THEN
    v_program_label := 'Olimpiada Regional Vigotsky 2027';
    v_wa_channel := 'coar_preu';
    SELECT id INTO v_course_id FROM public.courses WHERE category_code = 'olimpiadas' AND status = 'published' LIMIT 1;
  ELSE
    v_program_label := 'Simulacro Presencial Gratis Sábados';
    v_wa_channel := 'coar_preu';
  END IF;

  SELECT id INTO v_campus_id FROM public.campuses WHERE code = p_campus_code AND is_active = true LIMIT 1;
  IF v_campus_id IS NULL THEN
    SELECT id INTO v_campus_id FROM public.campuses WHERE label = p_campus_code AND is_active = true LIMIT 1;
  END IF;
  IF v_campus_id IS NULL THEN
    RAISE EXCEPTION 'INVALID_CAMPUS';
  END IF;

  IF p_age_group IN ('<14', '14-17') THEN
    IF NULLIF(trim(coalesce(p_guardian_name, '')), '') IS NULL OR trim(coalesce(p_guardian_dni, '')) !~ '^\d{8}$' THEN
      RAISE EXCEPTION 'GUARDIAN_REQUIRED_FOR_MINOR';
    END IF;

    INSERT INTO public.guardians (full_name, doc_type, doc_number, phone_whatsapp)
    VALUES (trim(p_guardian_name), 'DNI', trim(p_guardian_dni), v_g_phone_norm)
    ON CONFLICT (doc_type, doc_number) DO NOTHING
    RETURNING id INTO v_guardian_id;

    IF v_guardian_id IS NULL THEN
      SELECT id INTO v_guardian_id
      FROM public.guardians
      WHERE doc_type = 'DNI' AND doc_number = trim(p_guardian_dni);
    END IF;
  END IF;

  INSERT INTO public.registrations (
    idempotency_key, type, course_id, campus_id, program_snapshot, unsch_area,
    participant_name, dni, phone_whatsapp, age_group, guardian_id,
    school_name, grade_or_level, privacy_consent, commercial_consent,
    consent_ip_hash, wa_target_channel
  ) VALUES (
    p_idempotency_key, p_type, v_course_id, v_campus_id, v_program_label, NULLIF(trim(coalesce(p_unsch_area, '')), ''),
    trim(p_participant_name), trim(p_dni), v_phone_norm, p_age_group, v_guardian_id,
    NULLIF(trim(coalesce(p_school_name, '')), ''), NULLIF(trim(coalesce(p_grade_or_level, '')), ''),
    true, coalesce(p_commercial_consent, false),
    encode(extensions.digest(p_idempotency_key::text, 'sha256'), 'hex'), v_wa_channel
  )
  RETURNING id, code INTO v_new_id, v_new_code;

  RETURN jsonb_build_object(
    'id', v_new_id,
    'code', v_new_code,
    'wa_target_channel', v_wa_channel,
    'program_label', v_program_label,
    'already_existed', false
  );
END;
$$;

-- 2. Hardening evaluate_simulacro (no regalar respuesta 'A' si falta elección)
CREATE OR REPLACE FUNCTION public.evaluate_simulacro(p_mode text, p_answers jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_lead_id uuid;
  v_token uuid;
  v_score smallint := 0;
  v_details jsonb := '[]'::jsonb;
  q RECORD;
  v_sel_raw text;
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
    v_sel_raw := upper(coalesce(p_answers ->> q.id::text, ''));
    IF v_sel_raw NOT IN ('A', 'B', 'C') THEN
      v_ok := false;
      v_sel := '-';
    ELSE
      v_sel := v_sel_raw::char(1);
      v_ok := (v_sel = q.correct_option);
      IF v_ok THEN v_score := v_score + 1; END IF;

      INSERT INTO public.simulacro_attempt_answers (lead_id, question_id, selected_option, is_correct)
      VALUES (v_lead_id, q.id, v_sel, v_ok);
    END IF;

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

-- 3. Hardening unlock_simulacro_lead (no sobrescribir lead ya desbloqueado)
CREATE OR REPLACE FUNCTION public.unlock_simulacro_lead(
  p_attempt_token      uuid,
  p_lead_name          text,
  p_phone_whatsapp     text,
  p_is_adult_confirmed boolean,
  p_privacy_consent    boolean,
  p_commercial_consent boolean DEFAULT true
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_phone_norm text;
  v_mode       text;
  v_path       text;
BEGIN
  IF p_is_adult_confirmed IS NOT TRUE OR p_privacy_consent IS NOT TRUE THEN
    RAISE EXCEPTION 'ADULT_AND_PRIVACY_CONSENT_REQUIRED';
  END IF;

  v_phone_norm := regexp_replace(trim(p_phone_whatsapp), '\D', '', 'g');
  IF v_phone_norm ~ '^9\d{8}$' THEN
    v_phone_norm := '51' || v_phone_norm;
  END IF;
  IF v_phone_norm !~ '^519\d{8}$' THEN
    RAISE EXCEPTION 'INVALID_WHATSAPP_PHONE';
  END IF;

  UPDATE public.simulacro_leads
  SET
    lead_name          = COALESCE(NULLIF(trim(p_lead_name), ''), 'Postulante Adulto'),
    phone_whatsapp     = v_phone_norm,
    is_adult_confirmed = true,
    privacy_consent    = true,
    commercial_consent = coalesce(p_commercial_consent, true),
    unlocked_at        = now()
  WHERE attempt_token = p_attempt_token
    AND unlocked_at IS NULL
  RETURNING mode INTO v_mode;

  IF v_mode IS NULL THEN
    SELECT mode INTO v_mode
    FROM public.simulacro_leads
    WHERE attempt_token = p_attempt_token;
    IF v_mode IS NULL THEN
      RAISE EXCEPTION 'SIMULACRO_ATTEMPT_NOT_FOUND';
    END IF;
  END IF;

  SELECT storage_path INTO v_path
  FROM public.resources
  WHERE slug = CASE WHEN v_mode = 'docentes' THEN 'solucionario-docentes' ELSE 'solucionario-coar' END;

  RETURN jsonb_build_object(
    'unlocked', true,
    'mode', v_mode,
    'storage_path', coalesce(v_path, '')
  );
END;
$$;

-- 4. Endurecimiento Total de Inmutabilidad 2 años en reclamaciones (Art. 12 D.S. 011-2011-PCM)
CREATE OR REPLACE FUNCTION public.lock_consumer_fields_on_update()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.claim_code IS DISTINCT FROM NEW.claim_code
     OR OLD.provider_name IS DISTINCT FROM NEW.provider_name
     OR OLD.provider_ruc IS DISTINCT FROM NEW.provider_ruc
     OR OLD.provider_address IS DISTINCT FROM NEW.provider_address
     OR OLD.consumer_name IS DISTINCT FROM NEW.consumer_name
     OR OLD.consumer_doc_type IS DISTINCT FROM NEW.consumer_doc_type
     OR OLD.consumer_doc_number IS DISTINCT FROM NEW.consumer_doc_number
     OR OLD.consumer_address IS DISTINCT FROM NEW.consumer_address
     OR OLD.consumer_phone IS DISTINCT FROM NEW.consumer_phone
     OR OLD.consumer_email IS DISTINCT FROM NEW.consumer_email
     OR OLD.is_minor IS DISTINCT FROM NEW.is_minor
     OR OLD.guardian_id IS DISTINCT FROM NEW.guardian_id
     OR OLD.item_type IS DISTINCT FROM NEW.item_type
     OR OLD.claimed_amount IS DISTINCT FROM NEW.claimed_amount
     OR OLD.item_description IS DISTINCT FROM NEW.item_description
     OR OLD.claim_type IS DISTINCT FROM NEW.claim_type
     OR OLD.incident_detail IS DISTINCT FROM NEW.incident_detail
     OR OLD.consumer_request IS DISTINCT FROM NEW.consumer_request
     OR OLD.due_date IS DISTINCT FROM NEW.due_date
     OR OLD.retention_until IS DISTINCT FROM NEW.retention_until
     OR OLD.created_at IS DISTINCT FROM NEW.created_at THEN
    RAISE EXCEPTION 'IMMUTABLE_CONSUMER_DATA: Prohibido alterar hechos, proveedor o datos del consumidor.';
  END IF;

  IF OLD.status = 'ATENDIDO' AND (
     NEW.status IS DISTINCT FROM OLD.status
     OR NEW.provider_response IS DISTINCT FROM OLD.provider_response
     OR NEW.responded_at IS DISTINCT FROM OLD.responded_at
     OR NEW.responded_by IS DISTINCT FROM OLD.responded_by
     OR NEW.final_pdf_path IS DISTINCT FROM OLD.final_pdf_path
  ) THEN
    RAISE EXCEPTION 'RESPONSE_ALREADY_FINALIZED: La respuesta formal ya fue emitida y sellada.';
  END IF;

  RETURN NEW;
END;
$$;

-- 5. Sprint 3 RPCs Públicas para Libro de Reclamaciones (Tab 1 Registro + Tab 2 Consulta Anónima)
CREATE OR REPLACE FUNCTION public.submit_reclamacion(
  p_consumer_name       text,
  p_consumer_doc_type   text,
  p_consumer_doc_number text,
  p_consumer_address    text,
  p_consumer_phone      text,
  p_consumer_email      text,
  p_is_minor            boolean DEFAULT false,
  p_guardian_name       text DEFAULT NULL,
  p_guardian_doc_number text DEFAULT NULL,
  p_guardian_contact    text DEFAULT NULL,
  p_item_type           text DEFAULT 'servicio',
  p_claimed_amount      numeric DEFAULT 0,
  p_item_description    text DEFAULT '',
  p_claim_type          text DEFAULT 'reclamo',
  p_incident_detail     text DEFAULT '',
  p_consumer_request    text DEFAULT ''
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_guardian_id uuid := NULL;
  v_rec         RECORD;
BEGIN
  IF p_is_minor THEN
    IF NULLIF(trim(coalesce(p_guardian_name, '')), '') IS NULL OR char_length(trim(coalesce(p_guardian_doc_number, ''))) < 8 THEN
      RAISE EXCEPTION 'GUARDIAN_REQUIRED_FOR_MINOR_CLAIM';
    END IF;

    INSERT INTO public.guardians (full_name, doc_type, doc_number, contact_email)
    VALUES (trim(p_guardian_name), 'DNI', trim(p_guardian_doc_number), NULLIF(trim(coalesce(p_guardian_contact, '')), ''))
    ON CONFLICT (doc_type, doc_number) DO NOTHING
    RETURNING id INTO v_guardian_id;

    IF v_guardian_id IS NULL THEN
      SELECT id INTO v_guardian_id FROM public.guardians WHERE doc_type = 'DNI' AND doc_number = trim(p_guardian_doc_number);
    END IF;
  END IF;

  INSERT INTO public.reclamaciones (
    provider_name, provider_ruc, provider_address,
    consumer_name, consumer_doc_type, consumer_doc_number, consumer_address, consumer_phone, consumer_email,
    is_minor, guardian_id, item_type, claimed_amount, item_description, claim_type,
    incident_detail, consumer_request
  ) VALUES (
    '', '', '',
    trim(p_consumer_name), upper(trim(p_consumer_doc_type)), trim(p_consumer_doc_number), trim(p_consumer_address), trim(p_consumer_phone), lower(trim(p_consumer_email)),
    coalesce(p_is_minor, false), v_guardian_id, lower(trim(p_item_type)), coalesce(p_claimed_amount, 0), trim(p_item_description), lower(trim(p_claim_type)),
    trim(p_incident_detail), trim(p_consumer_request)
  )
  RETURNING id, claim_code, due_date, provider_name, provider_ruc, provider_address, created_at INTO v_rec;

  INSERT INTO public.reclamacion_audit_logs (reclamacion_id, event_type, actor, metadata)
  VALUES (v_rec.id, 'CREATED', 'consumer_public', jsonb_build_object('claim_code', v_rec.claim_code));

  RETURN jsonb_build_object(
    'id', v_rec.id,
    'claim_code', v_rec.claim_code,
    'due_date', v_rec.due_date,
    'provider_name', v_rec.provider_name,
    'provider_ruc', v_rec.provider_ruc,
    'provider_address', v_rec.provider_address,
    'created_at', v_rec.created_at
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lookup_reclamacion(
  p_claim_code text,
  p_verifier   text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_code text := upper(trim(p_claim_code));
  v_clean_ver  text := lower(trim(p_verifier));
  v_rec        RECORD;
BEGIN
  SELECT r.claim_code, r.status, r.due_date, r.claim_type, r.item_type, r.item_description,
         r.provider_name, r.provider_ruc, r.provider_address, r.consumer_name,
         r.consumer_doc_type, r.consumer_doc_number, r.incident_detail, r.consumer_request,
         r.provider_response, r.responded_at, r.created_at
  INTO v_rec
  FROM public.reclamaciones r
  LEFT JOIN public.guardians g ON g.id = r.guardian_id
  WHERE upper(r.claim_code) = v_clean_code
    AND (
      lower(trim(r.consumer_doc_number)) = v_clean_ver
      OR lower(trim(r.consumer_email)) = v_clean_ver
      OR (g.id IS NOT NULL AND lower(trim(g.doc_number)) = v_clean_ver)
    )
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'claim_code', v_rec.claim_code,
    'status', v_rec.status,
    'due_date', v_rec.due_date,
    'claim_type', v_rec.claim_type,
    'item_type', v_rec.item_type,
    'item_description', v_rec.item_description,
    'provider_name', v_rec.provider_name,
    'provider_ruc', v_rec.provider_ruc,
    'provider_address', v_rec.provider_address,
    'consumer_name', v_rec.consumer_name,
    'consumer_doc_type', v_rec.consumer_doc_type,
    'incident_detail', v_rec.incident_detail,
    'consumer_request', v_rec.consumer_request,
    'provider_response', v_rec.provider_response,
    'responded_at', v_rec.responded_at,
    'created_at', v_rec.created_at
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_reclamacion(
  text, text, text, text, text, text, boolean, text, text, text, text, numeric, text, text, text, text
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.lookup_reclamacion(text, text) TO anon, authenticated;

-- 6. Permitir a administradores insertar audit logs legales en reclamaciones
CREATE POLICY audit_logs_admin_insert ON public.reclamacion_audit_logs
  FOR INSERT WITH CHECK (public.is_admin());
