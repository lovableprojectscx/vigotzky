import { useState, type FormEvent } from 'react';
import { AlertCircle, FileDown, Printer, Search } from 'lucide-react';
import { TurnstileWidget } from '../../components/security/TurnstileWidget';
import { SeoHead } from '../../components/seo/SeoHead';
import { useSiteData } from '../../context/SiteDataContext';
import { reclamacionSchema } from '../../lib/validators';
import {
  lookupReclamacion,
  submitReclamacion,
  type ReclamacionCreatedResult,
  type ReclamacionLookupResult,
} from '../../services/reclamacionesService';

export function LibroReclamacionesPage() {
  const { settings } = useSiteData();
  const [tab, setTab] = useState<'registrar' | 'consultar'>('registrar');

  const [consumerName, setConsumerName] = useState('');
  const [docType, setDocType] = useState<'DNI' | 'CE'>('DNI');
  const [docNumber, setDocNumber] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [guardianDoc, setGuardianDoc] = useState('');
  const [guardianContact, setGuardianContact] = useState('');
  const [itemType, setItemType] = useState<'servicio' | 'producto'>('servicio');
  const [amount, setAmount] = useState('0');
  const [itemDesc, setItemDesc] = useState('');
  const [claimType, setClaimType] = useState<'reclamo' | 'queja'>('reclamo');
  const [detail, setDetail] = useState('');
  const [request, setRequest] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedClaim, setSubmittedClaim] = useState<ReclamacionCreatedResult | null>(null);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupVerifier, setLookupVerifier] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupData, setLookupData] = useState<ReclamacionLookupResult | null>(null);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const parsed = reclamacionSchema.safeParse({
      consumer_name: consumerName,
      consumer_doc_type: docType,
      consumer_doc_number: docNumber,
      consumer_address: address,
      consumer_phone: phone,
      consumer_email: email,
      is_minor: isMinor,
      guardian_name: guardianName,
      guardian_doc_number: guardianDoc,
      guardian_contact: guardianContact,
      item_type: itemType,
      claimed_amount: amount,
      item_description: itemDesc,
      claim_type: claimType,
      incident_detail: detail,
      consumer_request: request,
    });

    const next: Record<string, string> = {};
    if (!parsed.success) {
      for (const i of parsed.error.issues) {
        const k = String(i.path[0] || 'form');
        if (!next[k]) next[k] = i.message;
      }
    }
    if (!turnstileToken) {
      next.turnstile = 'Completa la verificación anti-bots antes de registrar tu hoja.';
    }
    if (!parsed.success || !turnstileToken) {
      setErrors(next);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const created = await submitReclamacion(parsed.data, turnstileToken);
      setSubmittedClaim(created);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Error registrando la hoja.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadCreatedPdf = async () => {
    if (!submittedClaim) return;
    setSubmitError(null);
    try {
      const { generateReclamacionPdfBytes, triggerPdfDownload } = await import('../../lib/pdfGenerator');
      const bytes = await generateReclamacionPdfBytes({
        claimCode: submittedClaim.claimCode,
        createdAtIso: submittedClaim.createdAt,
        dueDateIso: submittedClaim.dueDate,
        status: 'REGISTRADO',
        providerName: submittedClaim.providerName,
        providerRuc: submittedClaim.providerRuc,
        providerAddress: submittedClaim.providerAddress,
        consumerName,
        consumerDocType: docType,
        consumerDocNumber: docNumber,
        consumerAddress: address,
        consumerPhone: phone,
        consumerEmail: email,
        isMinor,
        guardianName: isMinor ? guardianName : null,
        guardianDocNumber: isMinor ? guardianDoc : null,
        guardianContact: isMinor ? guardianContact : null,
        claimType,
        itemType,
        itemDescription: itemDesc,
        claimedAmount: Number(amount || 0),
        incidentDetail: detail,
        consumerRequest: request,
      });
      triggerPdfDownload(bytes, `Constancia-${submittedClaim.claimCode}.pdf`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'No se pudo generar el PDF.');
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupLoading(true);
    setLookupMessage(null);
    setLookupData(null);
    try {
      const res = await lookupReclamacion(lookupCode, lookupVerifier);
      if (res.invalidFormat) {
        setLookupMessage('Código inválido: usa el formato LR-AAAA-NNNNNN (ej. LR-2026-000001) y tu DNI/CE o correo.');
      } else if (!res.found) {
        setLookupMessage('No encontramos una hoja registrada con esos datos.');
      } else {
        setLookupData(res);
        setLookupMessage(
          `Hoja ${res.claimCode} • Estado: ${res.status} • Plazo legal máximo: ${res.dueDate} (15 días hábiles).`,
        );
      }
    } catch (err) {
      setLookupMessage(err instanceof Error ? err.message : 'Error al consultar.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleDownloadLookupPdf = async () => {
    if (!lookupData?.found || !lookupData.claimCode) return;
    setLookupMessage(null);
    try {
      const { generateReclamacionPdfBytes, triggerPdfDownload } = await import('../../lib/pdfGenerator');
      const bytes = await generateReclamacionPdfBytes({
        claimCode: lookupData.claimCode,
        createdAtIso: lookupData.createdAt || new Date().toISOString(),
        dueDateIso: lookupData.dueDate || '',
        status: lookupData.status || 'REGISTRADO',
        providerName: lookupData.providerName || settings.legalBusinessName,
        providerRuc: lookupData.providerRuc || settings.legalRuc,
        providerAddress: lookupData.providerAddress || settings.legalAddress,
        consumerName: lookupData.consumerName || '',
        consumerDocType: lookupData.consumerDocType || 'DNI',
        consumerDocNumber: lookupData.consumerDocMasked || '',
        consumerAddress: lookupData.consumerAddress || '',
        consumerPhone: lookupData.consumerPhone || '',
        consumerEmail: lookupData.consumerEmail || '',
        isMinor: lookupData.isMinor,
        guardianName: lookupData.guardianName ?? null,
        claimType: lookupData.claimType || 'reclamo',
        itemType: lookupData.itemType || 'servicio',
        itemDescription: lookupData.itemDescription || '',
        claimedAmount: lookupData.claimedAmount ?? 0,
        incidentDetail: lookupData.incidentDetail || '',
        consumerRequest: lookupData.consumerRequest || '',
        providerResponse: lookupData.providerResponse,
        respondedAtIso: lookupData.respondedAt,
      });
      triggerPdfDownload(bytes, `Reporte-${lookupData.claimCode}.pdf`);
    } catch (err) {
      setLookupMessage(err instanceof Error ? err.message : 'No pudimos generar el reporte PDF.');
    }
  };

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Libro de Reclamaciones Virtual INDECOPI | Academia Vigotsky"
        description="Registra tu reclamo o queja (Anexo I D.S. 011-2011-PCM), descarga tu Constancia PDF y consulta el estado sin crear cuenta."
        canonicalPath="/libro-de-reclamaciones"
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">
              Canal del Consumidor • Anexo I D.S. N.° 011-2011-PCM • Ley N.° 31435
            </p>
            <h1 className="mt-1 font-display text-3xl font-black tracking-tight sm:text-4xl">Libro de Reclamaciones Virtual</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Registra tu reclamo o queja, descarga tu Constancia Oficial en PDF y recibe respuesta en máximo 15 días
              hábiles improrrogables.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:w-80 print:hidden">
            <button
              type="button"
              onClick={() => {
                setTurnstileToken('');
                setTab('registrar');
              }}
              className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold transition-colors ${
                tab === 'registrar'
                  ? 'bg-[#051638] text-white'
                  : 'border border-slate-200 bg-slate-100 text-[#051638] hover:bg-slate-200'
              }`}
            >
              1. Registrar Hoja de Reclamación
            </button>
            <button
              type="button"
              onClick={() => {
                setTurnstileToken('');
                setTab('consultar');
              }}
              className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold transition-colors ${
                tab === 'consultar'
                  ? 'bg-[#051638] text-white'
                  : 'border border-slate-200 bg-slate-100 text-[#051638] hover:bg-slate-200'
              }`}
            >
              2. Consultar Estado / Descargar PDF
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-10 lg:px-14">
        {tab === 'consultar' ? (
          <form
            onSubmit={handleLookup}
            className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs"
            data-testid="claim-lookup-form"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">
              Consulta anónima sin cuentas de usuario
            </p>
            <h2 className="text-2xl font-black text-[#051638]">Consultar Estado de Hoja de Reclamación</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="N.° Hoja (Ej. LR-2026-000001)"
                aria-label="Número de Hoja"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
              <input
                type="text"
                value={lookupVerifier}
                onChange={(e) => setLookupVerifier(e.target.value)}
                placeholder="DNI/CE o Correo registrado"
                aria-label="DNI, CE o correo registrado"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={lookupLoading}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#0B3D91] px-5 text-xs font-bold text-white transition-colors hover:bg-[#051638] disabled:opacity-60"
            >
              <Search className="h-4 w-4" /> {lookupLoading ? 'Consultando...' : 'Consultar Estado →'}
            </button>
            {lookupMessage && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F4F7FB] p-4 text-xs font-bold text-[#051638]" data-testid="lookup-result">
                <p>{lookupMessage}</p>
                {lookupData?.found && lookupData.providerResponse && (
                  <p className="rounded-lg bg-white p-3 font-normal text-slate-700">
                    <strong>Respuesta oficial:</strong> {lookupData.providerResponse}
                  </p>
                )}
                {lookupData?.found && (
                  <button
                    type="button"
                    onClick={handleDownloadLookupPdf}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-bold text-white"
                  >
                    <FileDown className="h-4 w-4" /> Descargar Reporte PDF Oficial
                  </button>
                )}
              </div>
            )}
          </form>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
              <div className="rounded-xl border border-slate-200 bg-[#F4F7FB] p-4 text-xs text-[#051638]">
                <p className="font-bold uppercase tracking-wider text-[#DC2626]">
                  Datos del proveedor (Anexo I D.S. 011-2011-PCM)
                </p>
                <p>
                  Razón Social: {settings.legalBusinessName} • RUC: {settings.legalRuc} • Sede: {settings.legalAddress}
                </p>
              </div>

              {submitError && (
                <div role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-bold text-[#E11D48]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <h2 className="text-sm font-black uppercase text-[#0B3D91]">1. Identificación del Consumidor</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={consumerName}
                    onChange={(e) => setConsumerName(e.target.value)}
                    placeholder="Nombres y Apellidos*"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm"
                  />
                  {errors.consumer_name && <p className="mt-1 text-xs font-bold text-[#E11D48]">{errors.consumer_name}</p>}
                </div>
                <div>
                  <div className="flex gap-2">
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value as 'DNI' | 'CE')}
                      className="min-h-[44px] rounded-lg border border-slate-300 bg-slate-50 px-2 text-xs font-bold"
                    >
                      <option value="DNI">DNI</option>
                      <option value="CE">CE</option>
                    </select>
                    <input
                      type="text"
                      value={docNumber}
                      onChange={(e) => setDocNumber(e.target.value)}
                      placeholder="N.° Doc*"
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm"
                    />
                  </div>
                  {errors.consumer_doc_number && (
                    <p className="mt-1 text-xs font-bold text-[#E11D48]">{errors.consumer_doc_number}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Domicilio actual*"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm"
                  />
                  {errors.consumer_address && <p className="mt-1 text-xs font-bold text-[#E11D48]">{errors.consumer_address}</p>}
                </div>
                <div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Teléfono*"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm"
                  />
                  {errors.consumer_phone && <p className="mt-1 text-xs font-bold text-[#E11D48]">{errors.consumer_phone}</p>}
                </div>
                <div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Correo para copia PDF*"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm"
                  />
                  {errors.consumer_email && <p className="mt-1 text-xs font-bold text-[#E11D48]">{errors.consumer_email}</p>}
                </div>
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-xs font-bold text-[#051638]">
                <input
                  type="checkbox"
                  checked={isMinor}
                  onChange={(e) => setIsMinor(e.target.checked)}
                  className="h-4 w-4 accent-[#0052FF]"
                />
                El consumidor es menor de edad (requiere datos del padre, madre o apoderado)
              </label>

              {isMinor && (
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#0052FF]/20 bg-[#EFF6FF]/60 p-3 sm:grid-cols-3">
                  <div>
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Nombre Apoderado*"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                    {errors.guardian_name && <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.guardian_name}</p>}
                  </div>
                  <div>
                    <input
                      type="text"
                      value={guardianDoc}
                      onChange={(e) => setGuardianDoc(e.target.value)}
                      placeholder="DNI/CE Apoderado*"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    />
                    {errors.guardian_doc_number && (
                      <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.guardian_doc_number}</p>
                    )}
                  </div>
                  <input
                    type="text"
                    value={guardianContact}
                    onChange={(e) => setGuardianContact(e.target.value)}
                    placeholder="Teléfono / Correo"
                    className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
              )}

              <h2 className="pt-2 text-sm font-black uppercase text-[#051638]">2. Bien Contratado y Detalle</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={itemType}
                  onChange={(e) => setItemType(e.target.value as 'servicio' | 'producto')}
                  className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="servicio">Servicio Académico</option>
                  <option value="producto">Producto / Material</option>
                </select>
                <div>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Monto S/"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                  {errors.claimed_amount && <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.claimed_amount}</p>}
                </div>
                <div>
                  <input
                    type="text"
                    value={itemDesc}
                    onChange={(e) => setItemDesc(e.target.value)}
                    placeholder="Descripción curso/servicio*"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                  {errors.item_description && <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.item_description}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-xs font-bold text-[#051638]">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="claimType"
                    checked={claimType === 'reclamo'}
                    onChange={() => setClaimType('reclamo')}
                    className="accent-[#0052FF]"
                  />
                  Reclamo (disconformidad con el servicio)
                </label>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="claimType"
                    checked={claimType === 'queja'}
                    onChange={() => setClaimType('queja')}
                    className="accent-[#0052FF]"
                  />
                  Queja (malestar en la atención)
                </label>
              </div>

              <div>
                <textarea
                  rows={3}
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  placeholder="Detalle de los hechos* (mínimo 10 caracteres)"
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm"
                />
                {errors.incident_detail && <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.incident_detail}</p>}
              </div>

              <div>
                <textarea
                  rows={2}
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                  placeholder="Pedido concreto del consumidor*"
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm"
                />
                {errors.consumer_request && <p className="mt-1 text-xs font-bold text-[#DC2626]">{errors.consumer_request}</p>}
              </div>

              <TurnstileWidget onVerify={setTurnstileToken} />
              {errors.turnstile && <p className="text-xs font-bold text-[#DC2626]">{errors.turnstile}</p>}

              <p className="text-[11px] text-slate-600">
                Aviso INDECOPI: La formulación del reclamo no impide acudir a otras vías ni es requisito previo para
                denunciar ante el INDECOPI. Plazo máximo de respuesta: 15 días hábiles improrrogables.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] w-full cursor-pointer rounded-xl bg-[#0052FF] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0B3D91] disabled:opacity-60"
              >
                {submitting ? 'Registrando Hoja Oficial...' : 'Registrar Hoja y Generar Constancia PDF →'}
              </button>
            </form>

            <aside className="space-y-4 self-start rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0052FF]">Anexo I INDECOPI</span>
                <span className="font-mono text-sm font-black text-[#DC2626]" data-testid="claim-code">
                  {submittedClaim ? submittedClaim.claimCode : 'Pendiente de registro'}
                </span>
              </div>
              {submittedClaim ? (
                <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-slate-700">
                  <p className="font-bold text-[#15803D]">CONSTANCIA OFICIAL GENERADA</p>
                  <p>Consumidor: {consumerName}</p>
                  <p>
                    Tipo: {claimType.toUpperCase()} • Bien: {itemType.toUpperCase()}
                  </p>
                  <p className="font-bold text-[#15803D]">Registrado • Fecha límite legal: {submittedClaim.dueDate}</p>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-slate-600">
                  Al registrar tu hoja se habilitará aquí tu código correlativo y la descarga de la Constancia Oficial
                  en PDF (plazo de respuesta: 15 días hábiles).
                </p>
              )}
              <button
                type="button"
                disabled={!submittedClaim}
                onClick={handleDownloadCreatedPdf}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white transition-colors hover:brightness-95 disabled:opacity-45"
              >
                <FileDown className="h-4 w-4" /> Descargar Reporte PDF (Anexo I)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#051638] transition-colors hover:bg-slate-50 print:hidden"
              >
                <Printer className="h-4 w-4" /> Imprimir constancia
              </button>
              <a
                href="/recursos/hoja-reclamacion-anexo1-blanco.pdf"
                download="hoja-reclamacion-anexo1-blanco.pdf"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FB] px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 print:hidden"
              >
                <FileDown className="h-4 w-4" /> Descargar Hoja Física en Blanco (PDF)
              </a>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
