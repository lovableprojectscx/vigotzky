-- Sprint 2: RPCs públicas transaccionales y seguras (3FN + Idempotencia + Protección Menores Ley 29733)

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

  -- Idempotencia ante doble clic o reintentos de red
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

  -- Normalización de celulares Perú (+51)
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
  END IF;

  -- Resolución de curso / programa y canal WhatsApp oficial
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

  -- Resolución de sede/modalidad normalizada
  SELECT id INTO v_campus_id FROM public.campuses WHERE code = p_campus_code AND is_active = true LIMIT 1;
  IF v_campus_id IS NULL THEN
    SELECT id INTO v_campus_id FROM public.campuses WHERE label = p_campus_code AND is_active = true LIMIT 1;
  END IF;
  IF v_campus_id IS NULL THEN
    v_campus_id := 1;
  END IF;

  -- Upsert normalizado de Apoderado para menores (<18 años, Ley N.° 29733)
  IF p_age_group IN ('<14', '14-17') THEN
    IF NULLIF(trim(coalesce(p_guardian_name, '')), '') IS NULL OR trim(coalesce(p_guardian_dni, '')) !~ '^\d{8}$' THEN
      RAISE EXCEPTION 'GUARDIAN_REQUIRED_FOR_MINOR';
    END IF;

    INSERT INTO public.guardians (full_name, doc_type, doc_number, phone_whatsapp)
    VALUES (trim(p_guardian_name), 'DNI', trim(p_guardian_dni), v_g_phone_norm)
    ON CONFLICT (doc_type, doc_number) DO UPDATE SET
      full_name = EXCLUDED.full_name,
      phone_whatsapp = COALESCE(EXCLUDED.phone_whatsapp, public.guardians.phone_whatsapp)
    RETURNING id INTO v_guardian_id;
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
    lead_name          = trim(p_lead_name),
    phone_whatsapp     = v_phone_norm,
    is_adult_confirmed = true,
    privacy_consent    = true,
    commercial_consent = coalesce(p_commercial_consent, true),
    unlocked_at        = now()
  WHERE attempt_token = p_attempt_token
  RETURNING mode INTO v_mode;

  IF v_mode IS NULL THEN
    RAISE EXCEPTION 'SIMULACRO_ATTEMPT_NOT_FOUND';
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

GRANT EXECUTE ON FUNCTION public.register_participant(
  uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, boolean, boolean
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.unlock_simulacro_lead(
  uuid, text, text, boolean, boolean, boolean
) TO anon, authenticated;
