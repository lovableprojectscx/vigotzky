import { describe, expect, it } from 'vitest';
import {
  courseSchema,
  dniSchema,
  phonePeSchema,
  reclamacionSchema,
  registrationSchema,
} from '../../src/lib/validators';
import { buildCourseWaUrl, buildRegistrationWaUrl, WA_NUMBERS } from '../../src/lib/whatsapp';
import { calculateBusinessDueDate, remainingBusinessDays } from '../../src/lib/dates-peru';
import { INITIAL_PROGRAMS } from '../../src/data/catalog';
import { buildCourseJsonLd, buildHomeGraphJsonLd } from '../../src/lib/seo';
import { buildSafeCsv, maskDni, sanitizeCsvCell } from '../../src/lib/csv';

describe('Validadores legales y formularios Vigotsky', () => {
  it('valida DNI peruano de 8 dígitos numéricos', () => {
    expect(dniSchema.safeParse('74829104').success).toBe(true);
    expect(dniSchema.safeParse('1234567').success).toBe(false);
    expect(dniSchema.safeParse('7482910A').success).toBe(false);
  });

  it('valida celular Perú (9 dígitos iniciando en 9)', () => {
    expect(phonePeSchema.safeParse('999212454').success).toBe(true);
    expect(phonePeSchema.safeParse('899212454').success).toBe(false);
    expect(phonePeSchema.safeParse('99921245').success).toBe(false);
  });

  it('exige padre/apoderado obligatorio cuando age_group es menor de 18 años (<14 o 14-17)', () => {
    const missingGuardian = registrationSchema.safeParse({
      type: 'olimpiada',
      program_label: 'Olimpiada Regional Vigotsky 2027',
      modality_campus: 'Presencial Sede Huamanga (Jr. 28 de Julio 178)',
      participant_name: 'Mateo Quispe Huamán',
      dni: '74829104',
      phone_whatsapp: '927000000',
      age_group: '14-17',
      privacy_consent: true,
    });
    expect(missingGuardian.success).toBe(false);
    if (!missingGuardian.success) {
      const paths = missingGuardian.error.issues.map((i) => i.path[0]);
      expect(paths).toContain('guardian_name');
      expect(paths).toContain('guardian_dni');
    }

    const withGuardian = registrationSchema.safeParse({
      type: 'olimpiada',
      program_label: 'Olimpiada Regional Vigotsky 2027',
      modality_campus: 'Presencial Sede Huamanga (Jr. 28 de Julio 178)',
      participant_name: 'Mateo Quispe Huamán',
      dni: '74829104',
      phone_whatsapp: '927000000',
      age_group: '14-17',
      guardian_name: 'Rosa Huamán Cárdenas',
      guardian_dni: '41203344',
      privacy_consent: true,
      commercial_consent: false,
    });
    expect(withGuardian.success).toBe(true);
  });

  it('rechaza nombres con números y rechaza envío sin consentimiento obligatorio Ley 29733', () => {
    const res = registrationSchema.safeParse({
      type: 'ciclo',
      program_label: 'Nombramiento y Ascenso Docente EBR 2027',
      modality_campus: 'Virtual en vivo',
      participant_name: 'Ana123',
      dni: '41203344',
      phone_whatsapp: '999212454',
      age_group: '18+',
      privacy_consent: false,
    });
    expect(res.success).toBe(false);
  });

  it('valida Libro de Reclamaciones e exige apoderado si is_minor es true', () => {
    const invalidMinor = reclamacionSchema.safeParse({
      consumer_name: 'Lucía Paredes',
      consumer_doc_type: 'DNI',
      consumer_doc_number: '74829104',
      consumer_address: 'Jr. Asamblea 240, Ayacucho',
      consumer_phone: '927145041',
      consumer_email: 'lucia@example.com',
      is_minor: true,
      item_type: 'servicio',
      claimed_amount: 150,
      item_description: 'Ciclo Pre UNSCH',
      claim_type: 'reclamo',
      incident_detail: 'Demora en entrega de material impreso de aula.',
      consumer_request: 'Entrega inmediata del compendio.',
    });
    expect(invalidMinor.success).toBe(false);

    const validMinor = reclamacionSchema.safeParse({
      consumer_name: 'Lucía Paredes',
      consumer_doc_type: 'DNI',
      consumer_doc_number: '74829104',
      consumer_address: 'Jr. Asamblea 240, Ayacucho',
      consumer_phone: '927145041',
      consumer_email: 'lucia@example.com',
      is_minor: true,
      guardian_name: 'Carlos Paredes',
      guardian_doc_number: '41203344',
      item_type: 'servicio',
      claimed_amount: 150,
      item_description: 'Ciclo Pre UNSCH',
      claim_type: 'reclamo',
      incident_detail: 'Demora en entrega de material impreso de aula.',
      consumer_request: 'Entrega inmediata del compendio.',
    });
    expect(validMinor.success).toBe(true);
  });

  it('valida regla RVM 215-2021-MINEDU y módulos obligatorios al publicar curso', () => {
    const missingConvenio = courseSchema.safeParse({
      title: 'Curso RVM Test',
      slug: 'curso-rvm-test',
      category: 'docentes',
      modality: 'virtual',
      hours: 40,
      investment_amount: 120,
      investment_label: 'S/ 120',
      cert_type: 'convenio_ayni',
      wa_channel: 'docentes',
      status: 'published',
      modules: [{ title: 'Módulo 1', hours: 40, topics: 'Casuística MINEDU' }],
    });
    expect(missingConvenio.success).toBe(false);

    const validCourse = courseSchema.safeParse({
      title: 'Nombramiento EBR 2027',
      slug: 'nombramiento-ebr-2027',
      category: 'docentes',
      modality: 'hibrido',
      hours: 50,
      investment_amount: 180,
      investment_label: 'S/ 180 regular',
      cert_type: 'convenio_ayni',
      cert_entity: 'Instituto Superior Pedagógico Público',
      wa_channel: 'docentes',
      status: 'published',
      modules: [{ title: 'Módulo 1', hours: 50, topics: 'Comprensión Lectora' }],
    });
    expect(validCourse.success).toBe(true);
  });
});

describe('Deep links de WhatsApp sin PII', () => {
  it('enruta al número oficial según canal y omite DNI y teléfonos en la URL', () => {
    const urlDocente = buildCourseWaUrl('Quechua Chanka EIB', 'Virtual en vivo', 'docentes');
    expect(urlDocente).toContain(`https://wa.me/${WA_NUMBERS.docentes}`);

    const urlReg = buildRegistrationWaUrl({
      code: '#OLI-2027-0041',
      type: 'olimpiada',
      programLabel: 'Olimpiada Regional Vigotsky 2027',
      modalityCampus: 'Presencial Sede Huamanga',
      channel: 'coar_preu',
    });
    expect(urlReg).toContain(`https://wa.me/${WA_NUMBERS.coar_preu}`);
    expect(decodeURIComponent(urlReg)).toContain('#OLI-2027-0041');
    expect(decodeURIComponent(urlReg).toLowerCase()).not.toContain('dni');
  });
});

describe('Cómputo de 15 días hábiles Perú (Libro de Reclamaciones)', () => {
  it('excluye sábados, domingos y feriados oficiales al calcular fecha límite', () => {
    // 2026-12-01 (martes): 15 días hábiles con feriados 2026-12-08 y 2026-12-09
    // Días hábiles contados: Dic 2,3,4 (3) + 7,10,11 (3=>6) + 14,15,16,17,18 (5=>11) + 21,22,23,24 (4=>15) = 2026-12-24
    const due = calculateBusinessDueDate('2026-12-01', ['2026-12-08', '2026-12-09'], 15);
    expect(due).toBe('2026-12-24');

    const rem = remainingBusinessDays('2026-12-21', '2026-12-24', []);
    expect(rem).toBe(3); // 22, 23, 24
  });
});

describe('Exportador CSV UTF-8 BOM + Anti-Formula Injection + Enmascarado DNI', () => {
  it('neutraliza fórmulas peligrosas (=, +, -, @) y preserva BOM UTF-8', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(sanitizeCsvCell('+SUM(A1:A2)')).toBe('"\'+SUM(A1:A2)"');
    expect(sanitizeCsvCell('@malicious')).toBe('"\'@malicious"');

    const csv = buildSafeCsv(['Código', 'Participante', 'DNI'], [['#VIG-01', '=EVIL', maskDni('74829104')]]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain("\"'=EVIL\"");
    expect(csv).toContain('****9104');
  });
});

describe('SEO/GEO @graph y consistencia del catálogo', () => {
  it('emite @graph único en Home con EducationalOrganization, FAQPage e ItemList', () => {
    const featured = INITIAL_PROGRAMS.filter((c) => c.isFeatured);
    const graph = buildHomeGraphJsonLd('Jr. 28 de Julio 178', '51999212454', '51927145041', featured);
    expect(graph['@context']).toBe('https://schema.org');
    expect(Array.isArray(graph['@graph'])).toBe(true);
    const types = (graph['@graph'] as Array<{ '@type': string }>).map((n) => n['@type']);
    expect(types).toEqual(['EducationalOrganization', 'FAQPage', 'ItemList']);
  });

  it('omite Offer.price cuando el monto es 0 (Olimpiada) e incluye teaches en cursos pagados', () => {
    const olimpiada = INITIAL_PROGRAMS.find((c) => c.slug === 'olimpiada-regional-vigotsky')!;
    const nomb = INITIAL_PROGRAMS.find((c) => c.slug === 'nombramiento-ebr-2027')!;

    const oliLd = buildCourseJsonLd(olimpiada);
    expect('price' in oliLd.offers).toBe(false);

    const nombLd = buildCourseJsonLd(nomb);
    expect('price' in nombLd.offers).toBe(false);
    expect(nombLd.offers.availability).toBe('https://schema.org/InStock');
    expect(Array.isArray(nombLd.teaches)).toBe(true);
    expect((nombLd.teaches as string[]).length).toBe(4);
    expect(INITIAL_PROGRAMS.every((c) => c.modules.length >= 2)).toBe(true);
    expect(INITIAL_PROGRAMS.every((c) => c.investmentAmount === 0)).toBe(true);
  });

  it('asigna una portada .webp única a cada uno de los 9 programas del catálogo', () => {
    const urls = INITIAL_PROGRAMS.map((c) => c.bannerUrl);
    expect(urls.every((url) => url.startsWith('/assets/') && url.endsWith('.webp'))).toBe(true);
    expect(new Set(urls).size).toBe(INITIAL_PROGRAMS.length);
  });
});
