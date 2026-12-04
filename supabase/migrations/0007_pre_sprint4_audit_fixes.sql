-- Pre-Sprint 4 Audit Fixes (Seguridad, Ley 29733, Anexo I INDECOPI, Feriados 2026-2027 y Atomicidad Cursos)

-- 1. Corregir submit_reclamacion: aceptar teléfono o correo en p_guardian_contact sin violar CHECK email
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
  v_guardian_id    uuid := NULL;
  v_contact_clean  text := NULLIF(trim(coalesce(p_guardian_contact, '')), '');
  v_guardian_email text := NULL;
  v_guardian_phone text := NULL;
  v_digits         text;
  v_rec            RECORD;
BEGIN
  IF p_is_minor THEN
    IF NULLIF(trim(coalesce(p_guardian_name, '')), '') IS NULL
       OR char_length(trim(coalesce(p_guardian_doc_number, ''))) < 8
       OR char_length(trim(coalesce(p_guardian_doc_number, ''))) > 12 THEN
      RAISE EXCEPTION 'GUARDIAN_REQUIRED_FOR_MINOR_CLAIM';
    END IF;

    IF v_contact_clean IS NOT NULL THEN
      IF v_contact_clean ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
        v_guardian_email := lower(v_contact_clean);
      ELSE
        v_digits := regexp_replace(v_contact_clean, '\D', '', 'g');
        IF v_digits ~ '^9\d{8}$' THEN
          v_guardian_phone := '51' || v_digits;
        ELSIF v_digits ~ '^519\d{8}$' THEN
          v_guardian_phone := v_digits;
        ELSE
          RAISE EXCEPTION 'INVALID_GUARDIAN_CONTACT';
        END IF;
      END IF;
    END IF;

    INSERT INTO public.guardians (full_name, doc_type, doc_number, phone_whatsapp, contact_email)
    VALUES (trim(p_guardian_name), 'DNI', trim(p_guardian_doc_number), v_guardian_phone, v_guardian_email)
    ON CONFLICT (doc_type, doc_number) DO NOTHING
    RETURNING id INTO v_guardian_id;

    IF v_guardian_id IS NULL THEN
      SELECT id INTO v_guardian_id
      FROM public.guardians
      WHERE doc_type = 'DNI' AND doc_number = trim(p_guardian_doc_number);
    END IF;
  END IF;

  INSERT INTO public.reclamaciones (
    provider_name, provider_ruc, provider_address,
    consumer_name, consumer_doc_type, consumer_doc_number, consumer_address, consumer_phone, consumer_email,
    is_minor, guardian_id, item_type, claimed_amount, item_description, claim_type,
    incident_detail, consumer_request
  ) VALUES (
    '', '', '',
    trim(p_consumer_name), upper(trim(p_consumer_doc_type)), trim(p_consumer_doc_number),
    trim(p_consumer_address), trim(p_consumer_phone), lower(trim(p_consumer_email)),
    coalesce(p_is_minor, false), v_guardian_id, lower(trim(p_item_type)),
    coalesce(p_claimed_amount, 0), trim(p_item_description), lower(trim(p_claim_type)),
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

-- 2. Completar payload de lookup_reclamacion con campos Anexo I para PDF en Tab 2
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
         r.claimed_amount, r.provider_name, r.provider_ruc, r.provider_address,
         r.consumer_name, r.consumer_doc_type, r.consumer_doc_number, r.consumer_address,
         r.consumer_phone, r.consumer_email, r.is_minor, g.full_name AS guardian_name,
         r.incident_detail, r.consumer_request, r.provider_response, r.responded_at, r.created_at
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
    'claimed_amount', coalesce(v_rec.claimed_amount, 0),
    'provider_name', v_rec.provider_name,
    'provider_ruc', v_rec.provider_ruc,
    'provider_address', v_rec.provider_address,
    'consumer_name', v_rec.consumer_name,
    'consumer_doc_type', v_rec.consumer_doc_type,
    'consumer_doc_masked', CASE
      WHEN char_length(v_rec.consumer_doc_number) >= 4 THEN '****' || right(v_rec.consumer_doc_number, 4)
      ELSE '****'
    END,
    'consumer_address', v_rec.consumer_address,
    'consumer_phone', v_rec.consumer_phone,
    'consumer_email', v_rec.consumer_email,
    'is_minor', v_rec.is_minor,
    'guardian_name', v_rec.guardian_name,
    'incident_detail', v_rec.incident_detail,
    'consumer_request', v_rec.consumer_request,
    'provider_response', v_rec.provider_response,
    'responded_at', v_rec.responded_at,
    'created_at', v_rec.created_at
  );
END;
$$;

-- 3. Ley 29733: p_commercial_consent nunca debe asumir DEFAULT true
CREATE OR REPLACE FUNCTION public.unlock_simulacro_lead(
  p_attempt_token      uuid,
  p_lead_name          text,
  p_phone_whatsapp     text,
  p_is_adult_confirmed boolean,
  p_privacy_consent    boolean,
  p_commercial_consent boolean DEFAULT false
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
    commercial_consent = coalesce(p_commercial_consent, false),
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
    'pdf_url', COALESCE(v_path, '/recursos/' || CASE WHEN v_mode = 'docentes' THEN 'solucionario-docentes' ELSE 'solucionario-coar' END || '.pdf')
  );
END;
$$;

INSERT INTO public.peru_holidays (holiday_date, description) VALUES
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
  ('2027-11-01', 'Todos los Santos'),
  ('2027-12-08', 'Inmaculada Concepción'),
  ('2027-12-09', 'Batalla de Ayacucho'),
  ('2027-12-25', 'Navidad')
ON CONFLICT (holiday_date) DO NOTHING;
