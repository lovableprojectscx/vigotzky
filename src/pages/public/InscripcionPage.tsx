import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Copy, MessageCircle, ShieldCheck } from 'lucide-react';
import { TurnstileWidget } from '../../components/security/TurnstileWidget';
import { SeoHead } from '../../components/seo/SeoHead';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { useSiteData } from '../../context/SiteDataContext';
import { registrationSchema } from '../../lib/validators';
import { normalizePePhoneInput, type WaChannel } from '../../lib/whatsapp';
import { submitRegistration } from '../../services/registrationService';

type TabType = 'ciclo' | 'olimpiada' | 'simulacro';

function createIdempotencyUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-000000000001';
}

export function InscripcionPage() {
  const [searchParams] = useSearchParams();
  const { trackEvent } = useCookieConsent();
  const { courses, campuses, settings } = useSiteData();

  const paramTab = searchParams.get('tipo');
  const resolvedTab: TabType =
    paramTab === 'olimpiada' ? 'olimpiada' : paramTab === 'simulacro' ? 'simulacro' : 'ciclo';
  const paramSlug = searchParams.get('slug') || courses[0]?.slug || 'nombramiento-ebr-2027';
  const paramArea = (searchParams.get('area') as 'I' | 'II' | 'III') || '';

  const [tab, setTab] = useState<TabType>(resolvedTab);
  const [selectedSlug, setSelectedSlug] = useState(paramSlug);
  const [campusCode, setCampusCode] = useState(campuses[0]?.code || 'presencial-huamanga');
  const [unschArea, setUnschArea] = useState<'I' | 'II' | 'III' | ''>(paramArea);
  const [participantName, setParticipantName] = useState('');
  const [dni, setDni] = useState('');
  const [phone, setPhone] = useState('');
  const [ageGroup, setAgeGroup] = useState<'<14' | '14-17' | '18+'>(resolvedTab === 'olimpiada' ? '14-17' : '18+');
  const [guardianName, setGuardianName] = useState('');
  const [guardianDni, setGuardianDni] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [gradeOrLevel, setGradeOrLevel] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [commercialConsent, setCommercialConsent] = useState(false);

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createIdempotencyUuid());
  const [turnstileToken, setTurnstileToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<{ code: string; waUrl: string; channel: WaChannel; programLabel: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Sincronización con navegación externa (?tipo=&slug=&area=)
  useEffect(() => {
    setTab(resolvedTab);
    if (resolvedTab === 'olimpiada') setAgeGroup((prev) => (prev === '18+' ? '14-17' : prev));
  }, [resolvedTab]);

  useEffect(() => {
    const validSlug = courses.some((c) => c.slug === paramSlug) ? paramSlug : courses[0]?.slug || '';
    if (validSlug) setSelectedSlug(validSlug);
  }, [paramSlug, courses]);

  useEffect(() => {
    if (paramArea) setUnschArea(paramArea);
  }, [paramArea]);

  const currentCourse = courses.find((p) => p.slug === selectedSlug) || courses[0];
  const currentCampus = campuses.find((c) => c.code === campusCode) || campuses[0];

  const resolveProgramLabel = () => {
    if (tab === 'olimpiada') return 'Olimpiada Regional Vigotsky 2027';
    if (tab === 'simulacro') return 'Simulacro Presencial Gratis Sábados';
    return currentCourse?.title || 'Programa Vigotsky';
  };

  const resolveChannel = (): WaChannel => {
    if (tab === 'olimpiada' || tab === 'simulacro') return 'coar_preu';
    return currentCourse?.waChannel || 'docentes';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const parsed = registrationSchema.safeParse({
      idempotency_key: idempotencyKey,
      type: tab,
      course_id: tab === 'ciclo' ? currentCourse?.id : null,
      program_label: resolveProgramLabel(),
      modality_campus: currentCampus?.label || campusCode,
      unsch_area: unschArea || null,
      participant_name: participantName,
      dni,
      phone_whatsapp: phone,
      age_group: ageGroup,
      guardian_name: guardianName,
      guardian_dni: guardianDni,
      guardian_phone: guardianPhone,
      school_name: schoolName,
      grade_or_level: gradeOrLevel,
      privacy_consent: privacyConsent,
      commercial_consent: commercialConsent,
    });

    const nextErr: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErr[key]) nextErr[key] = issue.message;
      }
    }
    if (!turnstileToken) {
      nextErr.turnstile = 'Completa la verificación anti-bots antes de registrar tu código.';
    }
    if (!parsed.success || !turnstileToken) {
      setErrors(nextErr);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await submitRegistration({
        idempotencyKey,
        input: parsed.data,
        courseSlug: tab === 'ciclo' ? currentCourse?.slug || null : null,
        campusCode: currentCampus?.code || campusCode,
        fallbackChannel: resolveChannel(),
        turnstileToken,
        waOverrideByChannel: {
          docentes: settings.waDocentes,
          coar_preu: settings.waCoarPreu,
        },
      });

      trackEvent('generate_lead', {
        registration_type: tab,
        is_minor: ageGroup !== '18+',
        has_commercial_opt_in: commercialConsent,
      });

      setReceipt({
        code: result.code,
        waUrl: result.waUrl,
        channel: result.channel,
        programLabel: result.programLabel,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Ocurrió un error al registrar tu inscripción.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const resetForAnother = () => {
    setReceipt(null);
    setParticipantName('');
    setDni('');
    setPhone('');
    setGuardianName('');
    setGuardianDni('');
    setGuardianPhone('');
    setSchoolName('');
    setGradeOrLevel('');
    setPrivacyConsent(false);
    setCommercialConsent(false);
    setTurnstileToken('');
    setIdempotencyKey(createIdempotencyUuid());
    setSubmitError(null);
    setErrors({});
  };

  if (receipt) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-14" data-testid="registration-receipt">
        <SeoHead
          title="Constancia de Pre-Matrícula | Academia Vigotsky"
          description="Tu código oficial de pre-matrícula fue generado correctamente."
          canonicalPath="/inscripcion"
        />
        <div className="space-y-6 rounded-3xl border border-[#15803D]/30 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-[#15803D]">
            <CheckCircle2 className="h-9 w-9" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider">Registro Confirmado</p>
              <h1 className="font-display text-2xl font-black text-[#051638]">¡Código Oficial Generado!</h1>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F4F7FB] p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold text-[#0052FF]">CÓDIGO DE PRE-MATRÍCULA</p>
              <p className="font-mono text-3xl font-black text-[#051638]" data-testid="receipt-code">
                {receipt.code}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-[#0052FF] transition-colors hover:bg-slate-50"
            >
              <Copy className="h-4 w-4" /> {copied ? '¡Copiado!' : 'Copiar código'}
            </button>
          </div>

          <div className="space-y-1 text-sm text-slate-700">
            <p>
              <strong>Programa:</strong> {receipt.programLabel}
            </p>
            <p>
              <strong>Modalidad / Sede:</strong> {currentCampus?.label || campusCode}
            </p>
            <p>
              <strong>Participante:</strong> {participantName}
            </p>
            <p className="text-xs font-semibold text-[#15803D]">
              Protección activa: tu DNI queda resguardado y nunca se envía en la URL de WhatsApp.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={receipt.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="receipt-wa-link"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 text-sm font-bold text-white transition-colors hover:bg-[#166534]"
            >
              <MessageCircle className="h-5 w-5" /> Abrir WhatsApp Oficial ahora →
            </a>
            <button
              type="button"
              onClick={resetForAnother}
              className="min-h-[48px] cursor-pointer rounded-xl border border-slate-200 bg-white px-5 text-xs font-bold text-[#051638] transition-colors hover:bg-slate-50"
            >
              Registrar otra inscripción
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Pre-Matrícula, Olimpiada 2027 y Simulacro Gratis | Vigotsky"
        description="Registra tu pre-matrícula en ciclos Docentes MINEDU, COAR, Pre UNSCH u Olimpiada Regional 2027 con validación Ley N.° 29733."
        canonicalPath="/inscripcion"
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">
            Pre-Matrícula e Inscripciones
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Reserva tu vacante sin pagos en línea y recibe atención directa por WhatsApp.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 lg:px-14">
        <div role="tablist" aria-label="Tipo de inscripción" className="mb-6 flex flex-wrap gap-2.5">
          {(
            [
              ['ciclo', '1. Ciclo / Capacitación'],
              ['olimpiada', '2. Olimpiada Regional 2027'],
              ['simulacro', '3. Simulacro Presencial Gratis'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => {
                setTab(id);
                if (id === 'olimpiada' && ageGroup === '18+') setAgeGroup('14-17');
              }}
              className={`min-h-[44px] cursor-pointer rounded-full px-5 text-xs font-bold transition-colors ${
                tab === id
                  ? 'bg-[#051638] text-white'
                  : 'border border-slate-200 bg-white text-[#051638] hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
            <h2 className="text-xl font-black text-[#051638]">Datos de Inscripción — {resolveProgramLabel()}</h2>

            {submitError && (
              <div
                role="alert"
                data-testid="registration-error"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-[#E11D48]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {tab === 'ciclo' && (
              <div>
                <label htmlFor="select-program" className="mb-1 block text-xs font-extrabold text-[#051638]">
                  Programa seleccionado*
                </label>
                <select
                  id="select-program"
                  value={currentCourse?.slug || selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
                >
                  {courses.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.title} ({p.investmentLabel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="select-campus" className="mb-1 block text-xs font-extrabold text-[#051638]">
                  Modalidad / Sede*
                </label>
                <select
                  id="select-campus"
                  value={campusCode}
                  onChange={(e) => setCampusCode(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
                >
                  {campuses.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="select-area" className="mb-1 block text-xs font-extrabold text-[#051638]">
                  Área UNSCH (si aplica)
                </label>
                <select
                  id="select-area"
                  value={unschArea}
                  onChange={(e) => setUnschArea(e.target.value as 'I' | 'II' | 'III' | '')}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
                >
                  <option value="">No aplica / Otra línea</option>
                  <option value="I">Área I — Ciencias e Ingenierías</option>
                  <option value="II">Área II — Letras, Derecho y Educación</option>
                  <option value="III">Área III — Biomédicas y Salud</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="participant-name" className="mb-1 block text-xs font-extrabold text-[#051638]">
                Nombres y Apellidos del Participante*
              </label>
              <input
                id="participant-name"
                type="text"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Ej. Mateo Quispe Huamán"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
              />
              {errors.participant_name && <p className="mt-1 text-xs font-bold text-[#E11D48]">{errors.participant_name}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="participant-dni" className="mb-1 block text-xs font-extrabold text-[#051638]">
                  DNI (8 dígitos)*
                </label>
                <input
                  id="participant-dni"
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={dni}
                  onChange={(e) => setDni(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder="74829104"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
                />
                {errors.dni && <p className="mt-1 text-xs font-bold text-[#E11D48]">{errors.dni}</p>}
              </div>

              <div>
                <label htmlFor="participant-phone" className="mb-1 block text-xs font-extrabold text-[#051638]">
                  Celular WhatsApp Perú (+51)*
                </label>
                <input
                  id="participant-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={15}
                  value={phone}
                  onChange={(e) => setPhone(normalizePePhoneInput(e.target.value))}
                  placeholder="927000000"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
                />
                {errors.phone_whatsapp && <p className="mt-1 text-xs font-bold text-[#E11D48]">{errors.phone_whatsapp}</p>}
              </div>
            </div>

            <fieldset className="rounded-xl border border-slate-200 bg-[#F4F7FB] p-4">
              <legend className="px-1 text-xs font-bold text-[#051638]">Edad del participante*</legend>
              <div className="mt-1 flex flex-wrap gap-4 text-xs font-semibold text-[#051638]">
                {(
                  [
                    ['<14', 'Menor de 14 años'],
                    ['14-17', '14 a 17 años'],
                    ['18+', '18 años o más'],
                  ] as const
                ).map(([val, lbl]) => (
                  <label key={val} className="flex min-h-[44px] cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="ageGroup"
                      checked={ageGroup === val}
                      onChange={() => setAgeGroup(val)}
                      className="h-4 w-4 accent-[#0052FF]"
                    />
                    {lbl}
                  </label>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Si es menor de 18 años, solicitaremos los datos del padre, madre o apoderado.
              </p>
            </fieldset>

            {ageGroup !== '18+' && (
              <div className="space-y-3 rounded-xl border border-[#0052FF]/20 bg-[#EFF6FF]/60 p-4" data-testid="guardian-block">
                <p className="text-xs font-bold text-[#051638]">
                  Datos obligatorios de Padre, Madre o Apoderado (Ley N.° 29733)
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="guardian-name" className="mb-1 block text-xs font-bold text-[#051638]">
                      Nombre completo*
                    </label>
                    <input
                      id="guardian-name"
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Rosa Huamán Cárdenas"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                    {errors.guardian_name && <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.guardian_name}</p>}
                  </div>
                  <div>
                    <label htmlFor="guardian-dni" className="mb-1 block text-xs font-bold text-[#051638]">
                      DNI Apoderado*
                    </label>
                    <input
                      id="guardian-dni"
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      value={guardianDni}
                      onChange={(e) => setGuardianDni(e.target.value.replace(/\D/g, '').slice(0, 8))}
                      placeholder="41203344"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                    {errors.guardian_dni && <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.guardian_dni}</p>}
                  </div>
                  <div>
                    <label htmlFor="guardian-phone" className="mb-1 block text-xs font-bold text-[#051638]">
                      Celular Apoderado
                    </label>
                    <input
                      id="guardian-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={15}
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(normalizePePhoneInput(e.target.value))}
                      placeholder="999111222"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                    {errors.guardian_phone && <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.guardian_phone}</p>}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="school-name" className="mb-1 block text-xs font-bold text-[#051638]">
                  Colegio (I.E.) o Institución
                </label>
                <input
                  id="school-name"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Ej. I.E. Mariscal Cáceres"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="grade-level" className="mb-1 block text-xs font-bold text-[#051638]">
                  Nivel / Grado
                </label>
                <input
                  id="grade-level"
                  type="text"
                  value={gradeOrLevel}
                  onChange={(e) => setGradeOrLevel(e.target.value)}
                  placeholder="Ej. 2.° de Secundaria"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F4F7FB] p-4 text-xs text-[#051638]">
              <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#0052FF]"
                />
                <span>
                  (Obligatorio) Declaro ser titular mayor de edad o padre/apoderado del menor y autorizo el
                  tratamiento según la{' '}
                  <Link to="/privacidad" target="_blank" className="font-bold text-[#0052FF] underline">
                    Política de Privacidad (Ley N.° 29733)
                  </Link>
                  .
                </span>
              </label>
              {errors.privacy_consent && <p className="text-xs font-bold text-[#DC2626]">{errors.privacy_consent}</p>}

              <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 text-slate-600">
                <input
                  type="checkbox"
                  checked={commercialConsent}
                  onChange={(e) => setCommercialConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#0052FF]"
                />
                <span>(Opcional) Deseo recibir información de nuevos ciclos, becas y simulacros por WhatsApp.</span>
              </label>
            </div>

            <TurnstileWidget onVerify={setTurnstileToken} />
            {errors.turnstile && <p className="text-xs font-bold text-[#DC2626]">{errors.turnstile}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#15803D] px-6 text-sm font-bold text-white transition-colors hover:bg-[#166534] disabled:opacity-60"
            >
              <MessageCircle className="h-5 w-5" />{' '}
              {submitting ? 'Registrando código oficial...' : 'Registrar Código y Abrir WhatsApp Oficial →'}
            </button>
          </div>

          <aside className="space-y-4 self-start rounded-2xl border border-slate-200 bg-white p-6 text-[#051638] shadow-xs lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">Atención Directa Vigotsky</p>
            <h3 className="text-xl font-black">¿Qué pasa al enviar?</h3>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li>1. Generamos tu código correlativo oficial (#VIG, #OLI o #SIM).</li>
              <li>2. Protegemos datos de menores y nunca enviamos tu DNI por URL de WhatsApp.</li>
              <li>3. Te atendemos según programa: Docentes (999 212 454) o COAR/PreU (927 145 041).</li>
            </ul>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F4F7FB] p-3 text-xs font-medium text-[#051638]">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#0052FF]" />
              <span>Sede única: Jr. 28 de Julio 178, 2do Piso, Huamanga.</span>
            </div>
          </aside>
        </form>
      </section>
    </div>
  );
}
