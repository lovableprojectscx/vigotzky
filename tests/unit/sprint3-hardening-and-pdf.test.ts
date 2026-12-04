import { afterEach, describe, expect, it, vi } from 'vitest';
import { getTodayLimaIso, PERU_HOLIDAYS_2026_2027, remainingBusinessDays } from '../../src/lib/dates-peru';
import { generateReclamacionPdfBytes, toWinAnsiSafe } from '../../src/lib/pdfGenerator';
import { supabase } from '../../src/lib/supabaseClient';
import { normalizePePhoneInput } from '../../src/lib/whatsapp';
import {
  ADMIN_INACTIVITY_MS,
  buildLeadsCsv,
  buildRegistrationsCsv,
  isAdminSessionExpired,
  touchAdminActivity,
  type AdminLeadRow,
  type AdminRegistrationRow,
} from '../../src/services/adminService';
import { submitReclamacion } from '../../src/services/reclamacionesService';
import { submitRegistration } from '../../src/services/registrationService';
import { unlockSimulacroPdf } from '../../src/services/simulacroService';

describe('Sprint 3 Unit — PDF Anexo I, Propagación de Errores RPC (no-fake-success) y CSV BOM', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('generateReclamacionPdfBytes genera un PDF binario válido (%PDF-) con y sin respuesta oficial', async () => {
    const bytes = await generateReclamacionPdfBytes({
      claimCode: 'LR-2026-000042',
      createdAtIso: '2026-12-04T15:00:00Z',
      dueDateIso: '2026-12-28',
      status: 'ATENDIDO',
      providerName: 'CORPORACION EDUCATIVA VIGOTSKY S.A.C.',
      providerRuc: '20600000000',
      providerAddress: 'Jr. Asamblea N° 180, Ayacucho',
      consumerName: 'Ana Lucía Pérez Quispe',
      consumerDocType: 'DNI',
      consumerDocNumber: '44556677',
      claimType: 'reclamo',
      itemType: 'servicio',
      itemDescription: 'Curso Preparación COAR',
      claimedAmount: 180,
      incidentDetail: 'Solicito precisión sobre horario del módulo 3 en vivo.',
      consumerRequest: 'Confirmación escrita del cronograma actualizado.',
      providerResponse: 'Se remitió el cronograma actualizado al correo del consumidor.',
      respondedAtIso: '2026-12-06T18:00:00Z',
    });

    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.byteLength).toBeGreaterThan(800);
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe('%PDF-');
  });

  it('submitRegistration lanza error visible cuando Supabase RPC falla (cero fake-success silencioso)', async () => {
    if (!supabase) return;
    vi.spyOn(supabase, 'rpc').mockResolvedValueOnce({
      data: null,
      error: { message: 'INVALID_CAMPUS', details: '', hint: '', code: 'P0001' },
      count: null,
      status: 400,
      statusText: 'Bad Request',
    } as never);

    await expect(
      submitRegistration({
        idempotencyKey: '00000000-0000-4000-8000-000000000001',
        input: {
          type: 'ciclo',
          course_id: 'nombramiento-ebr-2027',
          program_label: 'Nombramiento Docente EBR 2027',
          modality_campus: 'virtual-en-vivo',
          participant_name: 'María Huamán',
          dni: '40112233',
          phone_whatsapp: '999111222',
          age_group: '18+',
          privacy_consent: true,
          commercial_consent: false,
        },
        courseSlug: 'nombramiento-ebr-2027',
        campusCode: 'campus-invalido',
        fallbackChannel: 'docentes',
      }),
    ).rejects.toThrow(/sede o modalidad/i);
  });

  it('unlockSimulacroPdf lanza error si RPC unlock_simulacro_lead falla en Supabase', async () => {
    if (!supabase) return;
    vi.spyOn(supabase, 'rpc').mockResolvedValueOnce({
      data: null,
      error: { message: 'ATTEMPT_NOT_FOUND_OR_ALREADY_UNLOCKED', details: '', hint: '', code: 'P0001' },
      count: null,
      status: 400,
      statusText: 'Bad Request',
    } as never);

    await expect(
      unlockSimulacroPdf({
        attemptToken: '11111111-1111-4111-8111-111111111111',
        leadName: 'Postulante Test',
        phoneWhatsapp: '999111222',
        isAdultConfirmed: true,
        privacyConsent: true,
        commercialConsent: false,
        mode: 'docentes',
      }),
    ).rejects.toThrow(/No pudimos habilitar la descarga/i);
  });

  it('submitReclamacion lanza error si RPC submit_reclamacion falla en Supabase', async () => {
    if (!supabase) return;
    vi.spyOn(supabase, 'rpc').mockResolvedValueOnce({
      data: null,
      error: { message: 'DB_UNAVAILABLE', details: '', hint: '', code: '500' },
      count: null,
      status: 500,
      statusText: 'Internal Server Error',
    } as never);

    await expect(
      submitReclamacion({
        consumer_name: 'Carlos Mendoza',
        consumer_doc_type: 'DNI',
        consumer_doc_number: '41203344',
        consumer_address: 'Jr. Asamblea 180',
        consumer_phone: '999212454',
        consumer_email: 'carlos@example.com',
        is_minor: false,
        item_type: 'servicio',
        claimed_amount: 0,
        item_description: 'Curso EIB',
        claim_type: 'reclamo',
        incident_detail: 'Detalle suficientemente largo para pasar Zod.',
        consumer_request: 'Confirmación formal de horario.',
      }),
    ).rejects.toThrow(/No pudimos registrar tu hoja de reclamación/i);
  });

  it('buildRegistrationsCsv y buildLeadsCsv incluyen UTF-8 BOM y neutralizan fórmulas Excel (=,+,-,@)', () => {
    const regRows: AdminRegistrationRow[] = [
      {
        id: '1',
        code: '#VIG-2026-0001',
        type: 'ciclo',
        programSnapshot: 'Nombramiento Docente',
        participantName: '=cmd|"/C calc"!A0',
        dni: '40112233',
        dniMasked: '****2233',
        phoneWhatsapp: '999111222',
        ageGroup: '18+',
        isMinor: false,
        guardianName: null,
        guardianDni: null,
        guardianPhone: null,
        schoolName: null,
        gradeOrLevel: null,
        unschArea: null,
        commercialConsent: true,
        waTargetChannel: 'docentes',
        status: 'nuevo',
        createdAt: '2026-12-04T10:00:00Z',
      },
    ];
    const regCsv = buildRegistrationsCsv(regRows);
    expect(regCsv.startsWith('\uFEFF')).toBe(true);
    expect(regCsv).toContain('****2233');
    expect(regCsv).toContain("'=cmd|");

    const leadRows: AdminLeadRow[] = [
      {
        id: 'l1',
        mode: 'coar',
        score: 4,
        leadName: '+51999111222',
        phoneWhatsapp: '999111222',
        isAdultConfirmed: true,
        commercialConsent: false,
        unlockedAt: '2026-12-04T11:00:00Z',
        createdAt: '2026-12-04T10:55:00Z',
      },
    ];
    const leadCsv = buildLeadsCsv(leadRows);
    expect(leadCsv.startsWith('\uFEFF')).toBe(true);
    expect(leadCsv).toContain("'+51999111222");
    expect(leadCsv).toContain('4/5');
  });

  it('generateReclamacionPdfBytes sanitiza emojis/flechas WinAnsi, parte URLs largas y pagina textos extensos', async () => {
    expect(toWinAnsiSafe('Hola 😊 → ✓ ≤ 10')).toBe('Hola -> [OK] <= 10');
    const longIncident = Array.from({ length: 45 }, (_, idx) => `Linea_${idx + 1}: reclamo extenso con enlace https://vigotsky.pe/${'a'.repeat(80)}`).join(' ');
    const bytes = await generateReclamacionPdfBytes({
      claimCode: 'LR-2026-000777',
      createdAtIso: '2026-12-04T15:00:00Z',
      dueDateIso: '2026-12-28',
      status: 'EN_PROCESO',
      providerName: 'CORPORACION EDUCATIVA VIGOTSKY S.A.C.',
      providerRuc: '20600000000',
      providerAddress: 'Jr. Asamblea N° 180, Ayacucho',
      consumerName: 'Lucía Fernández 🙋‍♀️',
      consumerDocType: 'DNI',
      consumerDocNumber: '74125896',
      consumerAddress: 'Jr. Sol 123, Ayacucho',
      consumerPhone: '999111222',
      consumerEmail: 'lucia@example.com',
      isMinor: true,
      guardianName: 'Carmen Fernández',
      guardianDocNumber: '40123456',
      guardianContact: '988777666',
      claimType: 'reclamo',
      itemType: 'servicio',
      itemDescription: 'Ciclo Pre UNSCH → Área I',
      claimedAmount: 250,
      incidentDetail: longIncident,
      consumerRequest: 'Confirmación escrita ✅',
    });

    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe('%PDF-');
    expect(bytes.byteLength).toBeGreaterThan(1500);
  });

  it('normalizePePhoneInput permite teclear prefijo 51 paso a paso y recorta a 9 dígitos', () => {
    expect(normalizePePhoneInput('519992124')).toBe('519992124');
    expect(normalizePePhoneInput('5199921245')).toBe('5199921245');
    expect(normalizePePhoneInput('51999212454')).toBe('999212454');
    expect(normalizePePhoneInput('999-212-454')).toBe('999212454');
  });

  it('Admin timeout 30m y cálculo SLA Perú 2026-2027 funcionan con precisión', () => {
    localStorage.removeItem('vigotsky_admin_last_active');
    touchAdminActivity();
    expect(isAdminSessionExpired()).toBe(false);
    localStorage.setItem('vigotsky_admin_last_active', String(Date.now() - ADMIN_INACTIVITY_MS - 1000));
    expect(isAdminSessionExpired()).toBe(true);

    expect(getTodayLimaIso(new Date('2026-12-05T03:00:00Z'))).toBe('2026-12-04');
    expect(remainingBusinessDays('2026-12-07', '2026-12-10', PERU_HOLIDAYS_2026_2027)).toBe(1);
  });
});
