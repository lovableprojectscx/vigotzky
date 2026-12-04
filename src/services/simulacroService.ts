import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export type SimulacroMode = 'docentes' | 'coar';
export type QuizOptionKey = 'A' | 'B' | 'C';

export interface SimulacroQuestionDTO {
  id: string;
  questionOrder: number;
  topic: string;
  prompt: string;
  options: Array<{ key: QuizOptionKey; text: string }>;
}

export interface EvaluatedQuestionDetail {
  questionId: string;
  questionOrder: number;
  topic: string;
  selectedOption: QuizOptionKey | '-';
  correctOption: QuizOptionKey;
  isCorrect: boolean;
  explanation: string;
}

export interface SimulacroEvaluationResult {
  attemptToken: string;
  mode: SimulacroMode;
  score: number;
  total: number;
  details: EvaluatedQuestionDetail[];
  source: 'supabase' | 'offline-fallback';
}

interface LocalQuestionFull extends SimulacroQuestionDTO {
  correct: QuizOptionKey;
  explanation: string;
}

export const FALLBACK_QUESTIONS_BY_MODE: Record<SimulacroMode, LocalQuestionFull[]> = {
  docentes: [
    {
      id: 'd1',
      questionOrder: 1,
      topic: 'Retroalimentación CNEB',
      prompt:
        'Un estudiante resuelve un problema usando otro método y comete un error de signo. ¿Qué acción promueve retroalimentación por descubrimiento?',
      options: [
        { key: 'A', text: 'Indicarle directamente dónde está el error y copiarle el método correcto.' },
        { key: 'B', text: 'Pedirle que explique su razonamiento paso a paso y formular preguntas guía.' },
        { key: 'C', text: 'Felicitarlo sin corregir el signo para no frustrarlo.' },
      ],
      correct: 'B',
      explanation: 'Las rúbricas MINEDU priorizan la reflexión guiada por el docente para que el estudiante descubra su error.',
    },
    {
      id: 'd2',
      questionOrder: 2,
      topic: 'Conflicto Cognitivo',
      prompt: '¿Qué caracteriza mejor una situación que genera conflicto cognitivo en aula?',
      options: [
        { key: 'A', text: 'Desafiar saberes previos con un caso que el conocimiento actual no explica del todo.' },
        { key: 'B', text: 'Aplicar un examen escrito sin previo aviso.' },
        { key: 'C', text: 'Repetir definiciones de memoria antes de leer.' },
      ],
      correct: 'A',
      explanation: 'El conflicto cognitivo surge cuando una situación retadora cuestiona las hipótesis iniciales del estudiante.',
    },
    {
      id: 'd3',
      questionOrder: 3,
      topic: 'Quechua Chanka EIB',
      prompt: 'En escritura normalizada oficial MINEDU para Quechua Chanka, ¿cuántas vocales se utilizan?',
      options: [
        { key: 'A', text: 'Cinco vocales (a, e, i, o, u).' },
        { key: 'B', text: 'Tres vocales (a, i, u).' },
        { key: 'C', text: 'Cuatro vocales (a, e, i, u).' },
      ],
      correct: 'B',
      explanation: 'El sistema trivocálico normalizado oficial del Quechua Chanka emplea únicamente a, i, u.',
    },
    {
      id: 'd4',
      questionOrder: 4,
      topic: 'Evaluación Formativa',
      prompt: '¿Para qué sirven principalmente los criterios de evaluación compartidos al inicio de la sesión?',
      options: [
        { key: 'A', text: 'Para que los estudiantes conozcan qué se espera de su desempeño y puedan autorregularse.' },
        { key: 'B', text: 'Solo para llenar el registro auxiliar a fin de bimestre.' },
        { key: 'C', text: 'Para reducir la participación en clase.' },
      ],
      correct: 'A',
      explanation: 'Compartir criterios brinda autonomía y orienta la autoevaluación y coevaluación.',
    },
    {
      id: 'd5',
      questionOrder: 5,
      topic: 'DUA 3.0',
      prompt: 'El Diseño Universal para el Aprendizaje (DUA) plantea principalmente:',
      options: [
        { key: 'A', text: 'Un único formato rígido de ficha para todo el salón.' },
        { key: 'B', text: 'Múltiples formas de representación, acción/expresión y compromiso desde la planificación.' },
        { key: 'C', text: 'Separar a estudiantes con distintos ritmos fuera del aula.' },
      ],
      correct: 'B',
      explanation: 'DUA elimina barreras ofreciendo múltiples medios de acceso y expresión.',
    },
  ],
  coar: [
    {
      id: 'c1',
      questionOrder: 1,
      topic: 'Razonamiento Lógico',
      prompt: 'Si hoy es viernes, ¿qué día de la semana será dentro de 17 días?',
      options: [
        { key: 'A', text: 'Domingo' },
        { key: 'B', text: 'Lunes' },
        { key: 'C', text: 'Martes' },
      ],
      correct: 'B',
      explanation: '17 = 2×7 + 3; tres días después de viernes es lunes.',
    },
    {
      id: 'c2',
      questionOrder: 2,
      topic: 'Comprensión Lectora',
      prompt: 'En un texto argumentativo, la tesis representa:',
      options: [
        { key: 'A', text: 'La postura central que el autor defiende con razones.' },
        { key: 'B', text: 'Un ejemplo secundario al final.' },
        { key: 'C', text: 'La bibliografía citada.' },
      ],
      correct: 'A',
      explanation: 'La tesis sintetiza la postura defendida por el autor.',
    },
    {
      id: 'c3',
      questionOrder: 3,
      topic: 'Razonamiento Matemático',
      prompt: 'En una proporción directa, si 4 cuadernos cuestan S/ 28, ¿cuánto costarán 7 cuadernos?',
      options: [
        { key: 'A', text: 'S/ 42' },
        { key: 'B', text: 'S/ 49' },
        { key: 'C', text: 'S/ 56' },
      ],
      correct: 'B',
      explanation: 'Precio unitario S/ 7 × 7 cuadernos = S/ 49.',
    },
    {
      id: 'c4',
      questionOrder: 4,
      topic: 'Criterio Fluidez Verbal',
      prompt: '¿Cuál es el sinónimo más preciso de "PERSEVERANTE" en un contexto académico?',
      options: [
        { key: 'A', text: 'Constante' },
        { key: 'B', text: 'Esporádico' },
        { key: 'C', text: 'Indiferente' },
      ],
      correct: 'A',
      explanation: 'Perseverante equivale a constante y firme en un propósito.',
    },
    {
      id: 'c5',
      questionOrder: 5,
      topic: 'Habilidades Socioemocionales',
      prompt: 'En la entrevista personal COAR, ante un desacuerdo en equipo escolar, se valora principalmente:',
      options: [
        { key: 'A', text: 'Imponer tu idea sin escuchar.' },
        { key: 'B', text: 'Escuchar activamente, proponer acuerdos y asumir responsabilidades compartidas.' },
        { key: 'C', text: 'Evitar participar.' },
      ],
      correct: 'B',
      explanation: 'El perfil COAR evalúa liderazgo colaborativo, empatía y comunicación asertiva.',
    },
  ],
};

export function resolveSimulacroPdfUrl(mode: SimulacroMode): string {
  return mode === 'docentes' ? '/recursos/solucionario-docentes.pdf' : '/recursos/solucionario-coar.pdf';
}

export async function fetchSimulacroQuestions(mode: SimulacroMode): Promise<SimulacroQuestionDTO[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('get_simulacro_questions', { p_mode: mode });
    if (error || !Array.isArray(data) || data.length < 5) {
      throw new Error('No pudimos cargar las preguntas del simulacro en este momento.');
    }
    return data.slice(0, 5).map((q) => ({
      id: q.id,
      questionOrder: q.question_order,
      topic: q.topic,
      prompt: q.prompt,
      options: [
        { key: 'A', text: q.option_a },
        { key: 'B', text: q.option_b },
        { key: 'C', text: q.option_c },
      ],
    }));
  }
  return FALLBACK_QUESTIONS_BY_MODE[mode].map(({ correct: _c, explanation: _e, ...pub }) => pub);
}

export async function evaluateSimulacroAttempt(
  mode: SimulacroMode,
  answers: Record<string, QuizOptionKey>,
): Promise<SimulacroEvaluationResult> {
  const questionIds = Object.keys(answers);
  const usingUuidIds = questionIds.some((id) => id.length > 10);

  if (isSupabaseConfigured && supabase && usingUuidIds) {
    const { data, error } = await supabase.rpc('evaluate_simulacro', {
      p_mode: mode,
      p_answers: answers,
    });
    if (error || !data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('No pudimos evaluar tu simulacro en el servidor. Inténtalo nuevamente.');
    }
    const res = data as {
      attempt_token: string;
      score: number;
      total: number;
      details: Array<{
        question_id: string;
        question_order: number;
        topic: string;
        selected_option: QuizOptionKey | '-';
        correct_option: QuizOptionKey;
        is_correct: boolean;
        explanation: string;
      }>;
    };
    return {
      attemptToken: res.attempt_token,
      mode,
      score: res.score,
      total: res.total,
      details: res.details.map((d) => ({
        questionId: d.question_id,
        questionOrder: d.question_order,
        topic: d.topic,
        selectedOption: d.selected_option,
        correctOption: d.correct_option,
        isCorrect: d.is_correct,
        explanation: d.explanation,
      })),
      source: 'supabase',
    };
  }

  // Modo offline sin UUIDs / sin Supabase (tests unitarios o QA local antes de montar UUIDs)
  const localSet = FALLBACK_QUESTIONS_BY_MODE[mode];
  const details: EvaluatedQuestionDetail[] = localSet.map((q) => {
    const selectedOption = answers[q.id] || '-';
    const isCorrect = selectedOption === q.correct;
    return {
      questionId: q.id,
      questionOrder: q.questionOrder,
      topic: q.topic,
      selectedOption,
      correctOption: q.correct,
      isCorrect,
      explanation: q.explanation,
    };
  });

  return {
    attemptToken: 'offline-' + Date.now(),
    mode,
    score: details.filter((d) => d.isCorrect).length,
    total: 5,
    details,
    source: 'offline-fallback',
  };
}

export async function unlockSimulacroPdf(params: {
  attemptToken: string;
  leadName: string;
  phoneWhatsapp: string;
  isAdultConfirmed: boolean;
  privacyConsent: boolean;
  commercialConsent: boolean;
  mode?: SimulacroMode;
}): Promise<{ unlocked: boolean; pdfUrl: string }> {
  const mode = params.mode || 'docentes';
  const pdfUrl = resolveSimulacroPdfUrl(mode);

  if (isSupabaseConfigured && supabase && !params.attemptToken.startsWith('offline-')) {
    const { error } = await supabase.rpc('unlock_simulacro_lead', {
      p_attempt_token: params.attemptToken,
      p_lead_name: params.leadName,
      p_phone_whatsapp: params.phoneWhatsapp,
      p_is_adult_confirmed: params.isAdultConfirmed,
      p_privacy_consent: params.privacyConsent,
      p_commercial_consent: params.commercialConsent,
    });
    if (error) {
      throw new Error('No pudimos habilitar la descarga. Verifica tu número WhatsApp (+51) y los consentimientos.');
    }
    return { unlocked: true, pdfUrl };
  }
  return { unlocked: params.isAdultConfirmed && params.privacyConsent, pdfUrl };
}

export async function trackResourceDownload(slug: string): Promise<string | null> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.rpc('increment_resource_download', { p_slug: slug });
      return typeof data === 'string' ? data : null;
    } catch {
      return null;
    }
  }
  return null;
}
