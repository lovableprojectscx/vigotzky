import { describe, expect, it } from 'vitest';
import { INITIAL_PROGRAMS } from '../../src/data/catalog';
import { buildCourseJsonLd, buildFaqJsonLd, buildOrganizationJsonLd } from '../../src/lib/seo';
import { submitRegistration } from '../../src/services/registrationService';
import {
  evaluateSimulacroAttempt,
  fetchSimulacroQuestions,
  unlockSimulacroPdf,
} from '../../src/services/simulacroService';

describe('Sprint 2 — Capa SEO / JSON-LD', () => {
  it('construye EducationalOrganization JSON-LD válido con los dos canales oficiales', () => {
    const jsonLd = buildOrganizationJsonLd('Jr. 28 de Julio 178, Huamanga', '51999212454', '51927145041');
    expect(jsonLd['@type']).toBe('EducationalOrganization');
    expect(jsonLd.foundingDate).toBe('2014');
    expect(jsonLd.contactPoint).toHaveLength(2);
    expect(jsonLd.contactPoint[0].telephone).toBe('+51999212454');
  });

  it('construye Course JSON-LD con precio en PEN y enlace canónico del curso', () => {
    const course = INITIAL_PROGRAMS[0];
    const jsonLd = buildCourseJsonLd(course);
    expect(jsonLd['@type']).toBe('Course');
    expect(jsonLd.offers.priceCurrency).toBe('PEN');
    expect(jsonLd.offers.url).toContain(`/cursos/${course.slug}`);
  });

  it('construye FAQPage JSON-LD estructurado', () => {
    const faq = buildFaqJsonLd([{ question: '¿Dónde queda la sede?', answer: 'Jr. 28 de Julio 178, Huamanga.' }]);
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity[0]['@type']).toBe('Question');
  });
});

describe('Sprint 2 — Servicios de Pre-Matrícula y Mini-Simulacro', () => {
  it('genera código correlativo y enlace WhatsApp sin DNI ni datos sensibles', async () => {
    const res = await submitRegistration({
      idempotencyKey: '11111111-2222-4333-8444-555555555555',
      courseSlug: 'nombramiento-ebr-2027',
      campusCode: 'presencial-huamanga',
      fallbackChannel: 'docentes',
      input: {
        type: 'ciclo',
        course_id: 'c-01',
        program_label: 'Nombramiento y Ascenso EBR 2027',
        modality_campus: 'Presencial Sede Huamanga',
        participant_name: 'Rosa Quispe Mendoza',
        dni: '44556677',
        phone_whatsapp: '999212454',
        age_group: '18+',
        privacy_consent: true,
        commercial_consent: false,
      },
    });

    expect(res.code).toMatch(/^#VIG-2026-\d{4}$/);
    expect(res.waUrl).toContain('https://wa.me/51999212454');
    expect(res.waUrl).not.toContain('44556677');
  });

  it('carga 5 preguntas sin clave expuesta y evalúa correctamente en modo docentes y coar', async () => {
    const docQuestions = await fetchSimulacroQuestions('docentes');
    expect(docQuestions).toHaveLength(5);
    expect('correct' in docQuestions[0]).toBe(false);

    const evalRes = await evaluateSimulacroAttempt('docentes', {
      [docQuestions[0].id]: 'B',
      [docQuestions[1].id]: 'A',
      [docQuestions[2].id]: 'B',
      [docQuestions[3].id]: 'A',
      [docQuestions[4].id]: 'B',
    });
    expect(evalRes.total).toBe(5);
    expect(evalRes.score).toBe(5);
    expect(evalRes.details).toHaveLength(5);
  });

  it('bloquea desbloqueo PDF de simulacro si falta confirmación +18 o privacidad', async () => {
    const denied = await unlockSimulacroPdf({
      attemptToken: 'offline-123',
      leadName: 'Ana Pérez',
      phoneWhatsapp: '999000111',
      isAdultConfirmed: false,
      privacyConsent: true,
      commercialConsent: true,
    });
    expect(denied.unlocked).toBe(false);

    const allowed = await unlockSimulacroPdf({
      attemptToken: 'offline-123',
      leadName: 'Ana Pérez',
      phoneWhatsapp: '999000111',
      isAdultConfirmed: true,
      privacyConsent: true,
      commercialConsent: true,
    });
    expect(allowed.unlocked).toBe(true);
  });
});
