-- ============================================================================
-- Migración 0012: Retirar tarifas públicas numéricas ("Consultar por WhatsApp")
-- ============================================================================

UPDATE public.courses
SET
  investment_amount = 0,
  investment_label = CASE
    WHEN slug = 'preparacion-integral-coar' THEN 'Consultar por WhatsApp • Simulacros sábados y seminarios gratuitos'
    WHEN slug = 'ciclo-preuniversitario-unsch' THEN 'Consultar por WhatsApp (Inicio 4 de Enero)'
    WHEN slug = 'olimpiada-regional-vigotsky' THEN 'Ver bases de participación'
    ELSE 'Consultar por WhatsApp'
  END,
  promo_label = NULL,
  updated_at = timezone('utc', now());
