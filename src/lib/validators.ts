import { z } from 'zod';

export const dniSchema = z.string().trim().regex(/^\d{8}$/, 'El DNI debe tener exactamente 8 dígitos numéricos');

export const phonePeSchema = z
  .string()
  .trim()
  .regex(/^9\d{8}$/, 'El celular Perú debe tener 9 dígitos e iniciar en 9');

export const ageGroupSchema = z.enum(['<14', '14-17', '18+']);

export const registrationSchema = z
  .object({
    idempotency_key: z.string().uuid().optional(),
    type: z.enum(['ciclo', 'olimpiada', 'simulacro']),
    course_id: z.string().nullable().optional(),
    program_label: z.string().trim().min(3, 'Selecciona un programa'),
    modality_campus: z.string().trim().min(3, 'Selecciona modalidad o sede'),
    unsch_area: z.enum(['I', 'II', 'III']).nullable().optional(),
    participant_name: z
      .string()
      .trim()
      .min(3, 'Ingresa nombres y apellidos')
      .refine((v) => !/\d/.test(v), 'El nombre no debe contener números'),
    dni: dniSchema,
    phone_whatsapp: phonePeSchema,
    age_group: ageGroupSchema,
    guardian_name: z.string().trim().optional(),
    guardian_dni: z.string().trim().optional(),
    guardian_phone: z.string().trim().optional(),
    school_name: z.string().trim().optional(),
    grade_or_level: z.string().trim().optional(),
    privacy_consent: z.boolean(),
    commercial_consent: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.privacy_consent !== true) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Debes autorizar la Política de Privacidad (Ley N.° 29733)',
        path: ['privacy_consent'],
      });
    }
    if (data.age_group !== '18+') {
      if (!data.guardian_name || data.guardian_name.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'El nombre del padre, madre o apoderado es obligatorio para menores de 18 años',
          path: ['guardian_name'],
        });
      }
      if (!data.guardian_dni || !/^\d{8}$/.test(data.guardian_dni)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'El DNI del apoderado (8 dígitos) es obligatorio para menores de 18 años',
          path: ['guardian_dni'],
        });
      }
      if (data.guardian_phone && !/^9\d{8}$/.test(data.guardian_phone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Celular del apoderado inválido (9 dígitos iniciando en 9)',
          path: ['guardian_phone'],
        });
      }
    }
  });

export const reclamacionSchema = z
  .object({
    consumer_name: z.string().trim().min(3, 'Ingresa tus nombres y apellidos'),
    consumer_doc_type: z.enum(['DNI', 'CE']),
    consumer_doc_number: z.string().trim().min(8, 'Documento mínimo de 8 caracteres').max(12, 'Máximo 12 caracteres'),
    consumer_address: z.string().trim().min(5, 'Ingresa tu domicilio actual'),
    consumer_phone: z.string().trim().min(7, 'Teléfono inválido').max(20),
    consumer_email: z.string().trim().email('Correo electrónico inválido para enviarte la constancia'),
    is_minor: z.boolean().default(false),
    guardian_name: z.string().trim().optional(),
    guardian_doc_number: z.string().trim().optional(),
    guardian_contact: z.string().trim().optional(),
    item_type: z.enum(['servicio', 'producto']),
    claimed_amount: z.coerce.number().min(0, 'El monto no puede ser negativo'),
    item_description: z.string().trim().min(3, 'Describe el servicio o producto'),
    claim_type: z.enum(['reclamo', 'queja']),
    incident_detail: z.string().trim().min(10, 'Detalla los hechos (mínimo 10 caracteres)'),
    consumer_request: z.string().trim().min(5, 'Indica tu pedido concreto'),
  })
  .superRefine((d, ctx) => {
    if (d.consumer_doc_type === 'DNI' && !/^\d{8}$/.test(d.consumer_doc_number)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'El DNI debe tener exactamente 8 dígitos numéricos',
        path: ['consumer_doc_number'],
      });
    }
    if (d.is_minor) {
      if (!d.guardian_name || d.guardian_name.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Nombre del apoderado obligatorio para menor de edad',
          path: ['guardian_name'],
        });
      }
      if (!d.guardian_doc_number || d.guardian_doc_number.length < 8 || d.guardian_doc_number.length > 12) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Documento del apoderado inválido (entre 8 y 12 caracteres)',
          path: ['guardian_doc_number'],
        });
      }
    }
  });

export const courseSchema = z
  .object({
    title: z.string().trim().min(5, 'Título mínimo 5 caracteres'),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug inválido (solo minúsculas, números y guiones)'),
    short_summary: z.string().trim().min(10, 'Resumen mínimo de 10 caracteres').optional(),
    category: z.enum(['docentes', 'coar', 'pre_unsch', 'olimpiadas']),
    modality: z.enum(['presencial', 'virtual', 'hibrido']),
    hours: z.coerce.number().int().min(0),
    investment_amount: z.coerce.number().min(0),
    investment_label: z.string().trim().min(2),
    cert_type: z.enum(['privada', 'convenio_ayni']),
    cert_entity: z.string().trim().optional(),
    wa_channel: z.enum(['docentes', 'coar_preu']),
    status: z.enum(['published', 'hidden']),
    modules: z.array(z.object({ title: z.string().min(2), hours: z.coerce.number().int().min(1), topics: z.string().min(2) })),
  })
  .superRefine((c, ctx) => {
    if (c.status === 'published') {
      if (c.hours <= 0 && c.category !== 'olimpiadas') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Las horas pedagógicas son obligatorias para publicar',
          path: ['hours'],
        });
      }
      if (/confirmar/i.test(c.investment_label)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'No se permite publicar con "Por confirmar" en la inversión (Ley N.° 29571)',
          path: ['investment_label'],
        });
      }
      if (c.cert_type === 'convenio_ayni' && (!c.cert_entity || c.cert_entity.length < 3)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Debes indicar la entidad licenciante para Convenio AYNI (RVM N.° 215-2021-MINEDU)',
          path: ['cert_entity'],
        });
      }
      if (c.modules.length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Agrega al menos 1 módulo de temario antes de publicar',
          path: ['modules'],
        });
      }
    }
  });

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type ReclamacionInput = z.infer<typeof reclamacionSchema>;
export type CourseInput = z.infer<typeof courseSchema>;
