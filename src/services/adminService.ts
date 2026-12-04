import { buildSafeCsv, maskDni } from '../lib/csv';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { courseSchema, type CourseInput } from '../lib/validators';

export const ADMIN_INACTIVITY_MS = 30 * 60 * 1000;
export const ADMIN_LAST_ACTIVE_KEY = 'vigotsky_admin_last_active';

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'director' | 'secretaria';
  slotNumber: 1 | 2;
  isActive: boolean;
}

export interface AdminCourseRecord {
  id: string;
  slug: string;
  title: string;
  categoryCode: 'docentes' | 'coar' | 'pre_unsch' | 'olimpiadas';
  shortSummary: string;
  bannerUrl: string;
  modality: 'presencial' | 'virtual' | 'hibrido';
  hours: number;
  startDateLabel: string;
  scheduleLabel: string;
  investmentAmount: number;
  investmentLabel: string;
  promoLabel: string;
  certType: 'privada' | 'convenio_ayni';
  certEntity: string;
  waChannel: 'docentes' | 'coar_preu';
  isFeatured: boolean;
  status: 'published' | 'hidden';
  sortOrder: number;
  modules: Array<{ title: string; hours: number; topics: string }>;
}

export interface AdminRegistrationRow {
  id: string;
  code: string;
  type: string;
  programSnapshot: string;
  participantName: string;
  dni: string;
  dniMasked: string;
  phoneWhatsapp: string;
  ageGroup: string;
  isMinor: boolean;
  guardianName: string | null;
  guardianDni: string | null;
  guardianPhone: string | null;
  schoolName: string | null;
  gradeOrLevel: string | null;
  unschArea: string | null;
  commercialConsent: boolean;
  waTargetChannel: string;
  status: 'nuevo' | 'contactado' | 'confirmado' | 'archivado';
  createdAt: string;
}

export interface AdminLeadRow {
  id: string;
  mode: string;
  score: number;
  leadName: string | null;
  phoneWhatsapp: string | null;
  isAdultConfirmed: boolean;
  commercialConsent: boolean;
  unlockedAt: string | null;
  createdAt: string;
}

export interface AdminReclamacionRow {
  id: string;
  claimCode: string;
  providerName: string;
  providerRuc: string;
  providerAddress: string;
  consumerName: string;
  consumerDocType: string;
  consumerDocNumber: string;
  consumerEmail: string;
  consumerPhone: string;
  claimType: string;
  itemType: string;
  itemDescription: string;
  claimedAmount: number;
  incidentDetail: string;
  consumerRequest: string;
  status: 'REGISTRADO' | 'EN_PROCESO' | 'ATENDIDO';
  dueDate: string;
  providerResponse: string | null;
  respondedAt: string | null;
  createdAt: string;
}

export function touchAdminActivity(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(ADMIN_LAST_ACTIVE_KEY, String(Date.now()));
  }
}

export function isAdminSessionExpired(): boolean {
  if (typeof localStorage === 'undefined') return false;
  const raw = localStorage.getItem(ADMIN_LAST_ACTIVE_KEY);
  if (!raw) return false;
  return Date.now() - Number(raw) > ADMIN_INACTIVITY_MS;
}

export async function getActiveAdminProfile(): Promise<AdminProfile | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  if (isAdminSessionExpired()) {
    await supabase.auth.signOut();
    return null;
  }

  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;
  if (!user) return null;

  const { data, error } = await supabase
    .from('admin_users')
    .select('id, email, full_name, role, slot_number, is_active')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) return null;
  touchAdminActivity();
  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name,
    role: data.role as 'director' | 'secretaria',
    slotNumber: data.slot_number as 1 | 2,
    isActive: data.is_active,
  };
}

export async function signInAdmin(email: string, password: string): Promise<AdminProfile> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase Auth no está configurado en este entorno.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error || !data.user) {
    throw new Error('Correo o contraseña incorrectos.');
  }
  const { data: slot, error: slotErr } = await supabase
    .from('admin_users')
    .select('id, email, full_name, role, slot_number, is_active')
    .eq('id', data.user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (slotErr || !slot) {
    await supabase.auth.signOut();
    throw new Error('Tu usuario no pertenece a los 2 slots autorizados del Panel Vigotsky.');
  }

  touchAdminActivity();
  return {
    id: slot.id,
    email: slot.email,
    fullName: slot.full_name,
    role: slot.role as 'director' | 'secretaria',
    slotNumber: slot.slot_number as 1 | 2,
    isActive: slot.is_active,
  };
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase Auth no está configurado.');
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/admin/login`,
  });
  if (error) throw new Error('No se pudo enviar el correo de recuperación.');
}

export async function signOutAdmin(): Promise<void> {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(ADMIN_LAST_ACTIVE_KEY);
  }
  if (typeof sessionStorage !== 'undefined') {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith('vigotsky_claim_draft_')) {
        sessionStorage.removeItem(key);
      }
    }
  }
  if (supabase) await supabase.auth.signOut();
}

export async function listAdminCourses(): Promise<AdminCourseRecord[]> {
  if (!supabase) return [];
  const [coursesRes, modsRes] = await Promise.all([
    supabase.from('courses').select('*').order('sort_order', { ascending: true }),
    supabase.from('course_modules').select('*').order('module_order', { ascending: true }),
  ]);
  if (coursesRes.error) throw new Error(coursesRes.error.message);
  const byCourse = new Map<string, Array<{ title: string; hours: number; topics: string }>>();
  for (const m of modsRes.data ?? []) {
    const arr = byCourse.get(m.course_id) ?? [];
    arr.push({ title: m.title, hours: m.hours, topics: m.topics });
    byCourse.set(m.course_id, arr);
  }
  return (coursesRes.data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    categoryCode: c.category_code as AdminCourseRecord['categoryCode'],
    shortSummary: c.short_summary,
    bannerUrl: c.banner_url || '/assets/cursos/curso_banner_nombramiento.webp',
    modality: c.modality as AdminCourseRecord['modality'],
    hours: c.hours,
    startDateLabel: c.start_date_label,
    scheduleLabel: c.schedule_label,
    investmentAmount: Number(c.investment_amount),
    investmentLabel: c.investment_label,
    promoLabel: c.promo_label || '',
    certType: c.cert_type as 'privada' | 'convenio_ayni',
    certEntity: c.cert_entity || '',
    waChannel: c.wa_channel as 'docentes' | 'coar_preu',
    isFeatured: c.is_featured,
    status: c.status as 'published' | 'hidden',
    sortOrder: c.sort_order,
    modules: byCourse.get(c.id) ?? [],
  }));
}

const ALLOWED_IMAGE_MIME = new Set(['image/webp', 'image/jpeg', 'image/png']);

export async function uploadCourseBannerFile(file: File, slug: string): Promise<string> {
  if (!supabase) throw new Error('Supabase no configurado.');
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    throw new Error('Formato inválido: sube una imagen WebP, JPG o PNG (16:9).');
  }
  if (file.size > 1.5 * 1024 * 1024) {
    throw new Error('La portada 16:9 no puede superar 1.5 MB.');
  }
  const safeSlug = slug.replace(/[^a-z0-9-]/g, '') || 'draft';
  const ext = file.name.split('.').pop()?.toLowerCase() || 'webp';
  const path = `courses/${safeSlug}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('public-assets').upload(path, file, { upsert: true });
  if (error) throw new Error(`Error subiendo portada: ${error.message}`);
  const { data } = supabase.storage.from('public-assets').getPublicUrl(path);
  return data.publicUrl;
}

export async function saveAdminCourse(
  existingId: string | null,
  form: CourseInput & {
    short_summary: string;
    banner_url: string;
    start_date_label: string;
    schedule_label: string;
    promo_label?: string;
    is_featured: boolean;
  },
): Promise<string> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const parsed = courseSchema.safeParse(form);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || 'Revisa los datos obligatorios del curso.');
  }
  const validated = parsed.data;
  if (form.short_summary.trim().length < 10) {
    throw new Error('El resumen corto debe tener al menos 10 caracteres.');
  }

  const basePayload = {
    slug: validated.slug,
    title: validated.title,
    category_code: validated.category,
    short_summary: form.short_summary.trim(),
    banner_url: form.banner_url.trim(),
    modality: validated.modality,
    hours: validated.hours,
    start_date_label: form.start_date_label.trim(),
    schedule_label: form.schedule_label.trim(),
    investment_amount: validated.investment_amount,
    investment_label: validated.investment_label,
    promo_label: form.promo_label?.trim() || null,
    cert_type: validated.cert_type,
    cert_entity: validated.cert_type === 'convenio_ayni' ? validated.cert_entity?.trim() || null : null,
    wa_channel: validated.wa_channel,
    is_featured: form.is_featured,
    status: 'hidden', // primero oculto para asegurar módulos hijos en 1FN
  };

  let courseId = existingId;
  if (!courseId) {
    const { data, error } = await supabase.from('courses').insert(basePayload).select('id').single();
    if (error || !data) throw new Error(error?.message || 'Error creando el curso.');
    courseId = data.id;
  } else {
    const { error } = await supabase.from('courses').update(basePayload).eq('id', courseId);
    if (error) throw new Error(error.message);
    await supabase.from('course_modules').delete().eq('course_id', courseId);
  }

  const modRows = validated.modules.map((m, idx) => ({
    course_id: courseId!,
    module_order: idx + 1,
    title: m.title.trim(),
    hours: m.hours,
    topics: m.topics.trim(),
  }));
  const { error: modErr } = await supabase.from('course_modules').insert(modRows);
  if (modErr) throw new Error(modErr.message);

  if (validated.status === 'published') {
    const { error: pubErr } = await supabase.from('courses').update({ status: 'published' }).eq('id', courseId);
    if (pubErr) throw new Error(pubErr.message);
  }

  return courseId;
}

export async function toggleCourseVisibility(courseId: string, nextStatus: 'published' | 'hidden'): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('courses').update({ status: nextStatus }).eq('id', courseId);
  if (error) throw new Error(error.message);
}

export async function deleteAdminCourse(courseId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('courses').delete().eq('id', courseId);
  if (error) {
    if (error.message.toLowerCase().includes('foreign key') || error.code === '23503') {
      throw new Error('Este curso tiene pre-matrículas vinculadas. Solo se permite Ocultar del catálogo público.');
    }
    throw new Error(error.message);
  }
}

export async function listAdminRegistrations(): Promise<AdminRegistrationRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('registrations')
    .select('*, guardians(full_name, doc_number, phone_whatsapp)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => {
    const g = r.guardians as { full_name?: string; doc_number?: string; phone_whatsapp?: string | null } | null;
    return {
      id: r.id,
      code: r.code,
      type: r.type,
      programSnapshot: r.program_snapshot,
      participantName: r.participant_name,
      dni: r.dni,
      dniMasked: maskDni(r.dni),
      phoneWhatsapp: r.phone_whatsapp,
      ageGroup: r.age_group,
      isMinor: Boolean(r.is_minor),
      guardianName: g?.full_name ?? null,
      guardianDni: g?.doc_number ?? null,
      guardianPhone: g?.phone_whatsapp ?? null,
      schoolName: r.school_name,
      gradeOrLevel: r.grade_or_level,
      unschArea: r.unsch_area,
      commercialConsent: r.commercial_consent,
      waTargetChannel: r.wa_target_channel,
      status: r.status as AdminRegistrationRow['status'],
      createdAt: r.created_at,
    };
  });
}

export async function updateRegistrationStatus(id: string, status: AdminRegistrationRow['status']): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('registrations').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) throw new Error(error.message);
}

export function buildRegistrationsCsv(rows: AdminRegistrationRow[]): string {
  return buildSafeCsv(
    ['Código', 'Tipo', 'Programa', 'Participante', 'DNI Enmascarado', 'Edad', 'Apoderado', 'Celular WA', 'Estado', 'Fecha'],
    rows.map((r) => [
      r.code,
      r.type,
      r.programSnapshot,
      r.participantName,
      r.dniMasked,
      r.ageGroup,
      r.guardianName || '-',
      r.phoneWhatsapp,
      r.status,
      r.createdAt.slice(0, 10),
    ]),
  );
}

export async function listAdminLeads(): Promise<AdminLeadRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('simulacro_leads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((l) => ({
    id: l.id,
    mode: l.mode,
    score: l.score,
    leadName: l.lead_name,
    phoneWhatsapp: l.phone_whatsapp,
    isAdultConfirmed: l.is_adult_confirmed,
    commercialConsent: l.commercial_consent,
    unlockedAt: l.unlocked_at,
    createdAt: l.created_at,
  }));
}

export function buildLeadsCsv(rows: AdminLeadRow[]): string {
  return buildSafeCsv(
    ['Modo', 'Puntaje', 'Nombre', 'Celular WA', 'Adulto +18', 'Consentimiento Comercial', 'Fecha'],
    rows.map((l) => [
      l.mode,
      `${l.score}/5`,
      l.leadName || 'Anónimo',
      l.phoneWhatsapp || '-',
      l.isAdultConfirmed ? 'Sí' : 'No',
      l.commercialConsent ? 'Sí' : 'No',
      l.createdAt.slice(0, 10),
    ]),
  );
}

export async function listAdminReclamaciones(): Promise<AdminReclamacionRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('reclamaciones')
    .select('*')
    .order('due_date', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    claimCode: r.claim_code,
    providerName: r.provider_name,
    providerRuc: r.provider_ruc,
    providerAddress: r.provider_address,
    consumerName: r.consumer_name,
    consumerDocType: r.consumer_doc_type,
    consumerDocNumber: r.consumer_doc_number,
    consumerEmail: r.consumer_email,
    consumerPhone: r.consumer_phone,
    claimType: r.claim_type,
    itemType: r.item_type,
    itemDescription: r.item_description,
    claimedAmount: Number(r.claimed_amount),
    incidentDetail: r.incident_detail,
    consumerRequest: r.consumer_request,
    status: r.status as AdminReclamacionRow['status'],
    dueDate: r.due_date,
    providerResponse: r.provider_response,
    respondedAt: r.responded_at,
    createdAt: r.created_at,
  }));
}

export async function markClaimInProcess(id: string, adminEmail: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('reclamaciones').update({ status: 'EN_PROCESO' }).eq('id', id);
  if (error) throw new Error(error.message);
  const { error: logErr } = await supabase.from('reclamacion_audit_logs').insert({
    reclamacion_id: id,
    event_type: 'IN_PROGRESS',
    actor: adminEmail,
    metadata: {},
  });
  if (logErr) throw new Error(logErr.message);
}

export async function respondClaimFormal(id: string, adminId: string, adminEmail: string, responseText: string): Promise<void> {
  if (!supabase) return;
  if (responseText.trim().length < 10) {
    throw new Error('La respuesta formal al consumidor debe tener al menos 10 caracteres.');
  }
  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from('reclamaciones')
    .update({
      status: 'ATENDIDO',
      provider_response: responseText.trim(),
      responded_at: nowIso,
      responded_by: adminId,
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
  const { error: logErr } = await supabase.from('reclamacion_audit_logs').insert({
    reclamacion_id: id,
    event_type: 'RESPONDED',
    actor: adminEmail,
    metadata: { responded_at: nowIso },
  });
  if (logErr) throw new Error(logErr.message);
}

export async function listAdminSlots(): Promise<AdminProfile[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('admin_users')
    .select('id, email, full_name, role, slot_number, is_active')
    .order('slot_number', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((d) => ({
    id: d.id,
    email: d.email,
    fullName: d.full_name,
    role: d.role as 'director' | 'secretaria',
    slotNumber: d.slot_number as 1 | 2,
    isActive: d.is_active,
  }));
}

export async function updateDirectorSiteSettings(
  adminId: string,
  payload: {
    wa_docentes: string;
    wa_coar_preu: string;
    classroom_url: string;
    classroom_mode: 'direct' | 'guide';
    legal_business_name: string;
    legal_ruc: string;
    legal_address: string;
    rnpdp_codes: string;
    claims_notification_email: string;
  },
): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const { error } = await supabase
    .from('site_settings')
    .update({
      ...payload,
      updated_by: adminId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', 1);
  if (error) throw new Error(error.message);
}
