import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, FileDown } from 'lucide-react';
import { SeoHead } from '../../components/seo/SeoHead';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { normalizePePhoneInput } from '../../lib/whatsapp';
import {
  evaluateSimulacroAttempt,
  FALLBACK_QUESTIONS_BY_MODE,
  fetchSimulacroQuestions,
  resolveSimulacroPdfUrl,
  trackResourceDownload,
  unlockSimulacroPdf,
  type QuizOptionKey,
  type SimulacroEvaluationResult,
  type SimulacroMode,
  type SimulacroQuestionDTO,
} from '../../services/simulacroService';

export function SimulacrosPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { trackEvent } = useCookieConsent();
  const urlMode: SimulacroMode = searchParams.get('modo') === 'coar' ? 'coar' : 'docentes';

  const [mode, setMode] = useState<SimulacroMode>(urlMode);
  const [questions, setQuestions] = useState<SimulacroQuestionDTO[]>(() =>
    FALLBACK_QUESTIONS_BY_MODE[urlMode].map(({ correct: _c, explanation: _e, ...pub }) => pub),
  );
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizOptionKey>>({});
  const [evaluation, setEvaluation] = useState<SimulacroEvaluationResult | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [leadName, setLeadName] = useState('');
  const [leadWa, setLeadWa] = useState('');
  const [leadAdult, setLeadAdult] = useState(false);
  const [leadPrivacy, setLeadPrivacy] = useState(false);
  const [leadCommercial, setLeadCommercial] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockedPdfUrl, setUnlockedPdfUrl] = useState<string | null>(null);
  const questionsRef = useRef<SimulacroQuestionDTO[]>(questions);
  questionsRef.current = questions;

  // Resincroniza si el usuario entra desde enlaces externos ?modo=coar o ?modo=docentes
  useEffect(() => {
    setMode(urlMode);
    setStep(0);
    setAnswers({});
    setEvaluation(null);
    setUnlockedPdfUrl(null);
  }, [urlMode]);

  useEffect(() => {
    let active = true;
    setLoadingQuestions(true);
    setErrorMsg(null);
    fetchSimulacroQuestions(mode)
      .then((loaded) => {
        if (active && loaded.length >= 5) {
          const prevQuestions = questionsRef.current;
          setQuestions(loaded);
          setAnswers((prevAnswers) => {
            if (Object.keys(prevAnswers).length === 0) return prevAnswers;
            const remapped: Record<string, QuizOptionKey> = {};
            prevQuestions.forEach((oldQ, idx) => {
              const selected = prevAnswers[oldQ.id];
              const newQ = loaded[idx];
              if (selected && newQ) {
                remapped[newQ.id] = selected;
              }
            });
            return Object.keys(remapped).length > 0 ? remapped : prevAnswers;
          });
        }
      })
      .catch((err) => {
        if (active) setErrorMsg(err instanceof Error ? err.message : 'Error cargando preguntas.');
      })
      .finally(() => {
        if (active) setLoadingQuestions(false);
      });
    return () => {
      active = false;
    };
  }, [mode]);

  const currentQ = questions[step] || questions[0];

  const switchMode = (nextMode: SimulacroMode) => {
    setQuestions(FALLBACK_QUESTIONS_BY_MODE[nextMode].map(({ correct: _c, explanation: _e, ...pub }) => pub));
    setMode(nextMode);
    setStep(0);
    setAnswers({});
    setEvaluation(null);
    setUnlockedPdfUrl(null);
    setErrorMsg(null);
    setSearchParams({ modo: nextMode }, { replace: true });
  };

  const handleFinish = async () => {
    if (evaluating) return;
    setEvaluating(true);
    setErrorMsg(null);
    try {
      const result = await evaluateSimulacroAttempt(mode, answers);
      setEvaluation(result);
      trackEvent('quiz_complete', { mode, score: result.score });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No pudimos evaluar tu simulacro.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleUnlockPdf = async () => {
    if (!evaluation || unlocking) return;
    setErrorMsg(null);
    setUnlocking(true);
    try {
      const res = await unlockSimulacroPdf({
        attemptToken: evaluation.attemptToken,
        leadName: leadName.trim() || 'Postulante Adulto',
        phoneWhatsapp: leadWa,
        isAdultConfirmed: leadAdult,
        privacyConsent: leadPrivacy,
        commercialConsent: leadCommercial,
        mode,
      });
      if (res.unlocked) {
        setUnlockedPdfUrl(res.pdfUrl || resolveSimulacroPdfUrl(mode));
        trackEvent('lead_simulacro_pdf', { mode });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No pudimos habilitar la descarga.');
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Mini-Simulacro Diagnóstico Gratis (Docentes y COAR) | Vigotsky"
        description="Evalúa tu nivel en 5 preguntas reales con puntaje y explicación pedagógica inmediata en pantalla sin login."
        canonicalPath="/simulacros"
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">Mini-Simulacro Diagnóstico</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              5 preguntas reales con puntaje y solucionario al instante.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:w-72">
            <button
              type="button"
              onClick={() => switchMode('docentes')}
              className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold transition-colors ${
                mode === 'docentes'
                  ? 'bg-[#051638] text-white'
                  : 'border border-slate-200 bg-slate-100 text-[#051638] hover:bg-slate-200'
              }`}
            >
              Docentes (Casuística / EIB)
            </button>
            <button
              type="button"
              onClick={() => switchMode('coar')}
              className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold transition-colors ${
                mode === 'coar'
                  ? 'bg-[#051638] text-white'
                  : 'border border-slate-200 bg-slate-100 text-[#051638] hover:bg-slate-200'
              }`}
            >
              Escolares COAR
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-10 lg:px-14">
        {errorMsg && (
          <div
            role="alert"
            className="mx-auto mb-6 flex max-w-3xl items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-[#DC2626]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!evaluation ? (
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-4 flex items-center justify-between text-xs font-bold">
              <span className="text-[#0052FF]">
                PREGUNTA {step + 1} DE {questions.length} • {currentQ.topic.toUpperCase()}
              </span>
              <span className="text-[#15803D]">
                {loadingQuestions ? 'Sincronizando banco...' : 'Sin login • Resultado inmediato'}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#051638]">{currentQ.prompt}</h2>
            <fieldset className="mt-5 space-y-3">
              {currentQ.options.map((opt) => {
                const selected = answers[currentQ.id] === opt.key;
                return (
                  <label
                    key={opt.key}
                    className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm font-medium transition-colors ${
                      selected
                        ? 'border-[#0052FF] bg-[#EFF6FF] font-bold text-[#051638]'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={currentQ.id}
                      checked={selected}
                      onChange={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.key }))}
                      className="h-4 w-4 accent-[#0052FF]"
                    />
                    <span>
                      <strong>{opt.key})</strong> {opt.text}
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <div className="mt-6 flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold text-slate-600 disabled:opacity-40"
              >
                ← Anterior
              </button>
              {step < questions.length - 1 ? (
                <button
                  type="button"
                  disabled={!answers[currentQ.id]}
                  onClick={() => setStep((s) => s + 1)}
                  className="min-h-[44px] cursor-pointer rounded-xl bg-[#0052FF] px-6 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91] disabled:opacity-40"
                >
                  Siguiente pregunta ({step + 1}/{questions.length}) →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!answers[currentQ.id] || evaluating}
                  onClick={handleFinish}
                  className="min-h-[44px] cursor-pointer rounded-xl bg-[#15803D] px-6 text-xs font-bold text-white transition-colors hover:bg-[#166534] disabled:opacity-40"
                >
                  {evaluating ? 'Evaluando...' : 'Ver mi puntaje y solucionario →'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12" data-testid="simulacro-result">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-black text-[#051638]">Puntaje Obtenido: {evaluation.score} / 5</h2>
                <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#0052FF]">
                  {Math.round((evaluation.score / 5) * 100)}% NIVEL LOGRADO
                </span>
              </div>

              <div className="space-y-3">
                {evaluation.details.map((d, idx) => (
                  <div key={d.questionId} className="rounded-xl border border-slate-100 bg-[#F4F7FB] p-4 text-xs">
                    <p className={`font-bold ${d.isCorrect ? 'text-[#15803D]' : 'text-[#DC2626]'}`}>
                      P{idx + 1} • {d.topic}: {d.isCorrect ? 'Correcta' : `Incorrecta (elegiste ${d.selectedOption})`} • Clave{' '}
                      {d.correctOption}
                    </p>
                    <p className="mt-1 text-slate-600">{d.explanation}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/inscripcion?tipo=simulacro"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#0052FF] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
                >
                  Reservar Simulacro Presencial Gratis →
                </Link>
                <button
                  type="button"
                  onClick={() => switchMode(mode)}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-[#051638] transition-colors hover:bg-slate-50"
                >
                  Volver a intentar
                </button>
              </div>
            </div>

            <aside className="space-y-4 self-start rounded-2xl border border-slate-200 bg-white p-6 text-[#051638] shadow-xs lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">Descarga PDF (+18 años)</p>
              <h3 className="text-lg font-extrabold">¿Quieres el banco PDF comentado?</h3>
              {unlockedPdfUrl ? (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F4F7FB] p-4">
                  <p className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4" /> ¡PDF habilitado!
                  </p>
                  <a
                    href={unlockedPdfUrl}
                    download={`solucionario-${mode}.pdf`}
                    onClick={() => {
                      void trackResourceDownload(mode === 'docentes' ? 'solucionario-docentes' : 'solucionario-coar');
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white transition-colors hover:brightness-95"
                  >
                    <FileDown className="h-4 w-4" /> Descargar Solucionario PDF ↓
                  </a>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Tu nombre (opcional)"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#051638]"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    value={leadWa}
                    onChange={(e) => setLeadWa(normalizePePhoneInput(e.target.value))}
                    placeholder="Tu WhatsApp: 9XXXXXXXX*"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#051638]"
                  />
                  <label className="flex min-h-[44px] cursor-pointer items-start gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={leadAdult}
                      onChange={(e) => setLeadAdult(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#0052FF]"
                    />
                    <span>Confirmo tener 18 años o más (si eres menor, reserva vía Pre-Matrícula con tu apoderado)</span>
                  </label>
                  <label className="flex min-h-[44px] cursor-pointer items-start gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={leadPrivacy}
                      onChange={(e) => setLeadPrivacy(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#0052FF]"
                    />
                    <span>Acepto Política de Privacidad (Ley N.° 29733)</span>
                  </label>
                  <label className="flex min-h-[44px] cursor-pointer items-start gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={leadCommercial}
                      onChange={(e) => setLeadCommercial(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#0052FF]"
                    />
                    <span>(Opcional) Autorizo recibir información comercial de ciclos Vigotsky por WhatsApp</span>
                  </label>
                  <button
                    type="button"
                    disabled={unlocking || !/^9\d{8}$/.test(leadWa) || !leadAdult || !leadPrivacy}
                    onClick={handleUnlockPdf}
                    className="min-h-[44px] w-full cursor-pointer rounded-xl bg-[#15803D] px-4 text-xs font-bold text-white transition-colors hover:bg-[#166534] disabled:opacity-40"
                  >
                    {unlocking ? 'Habilitando PDF...' : 'Recibir Banco PDF Comentado →'}
                  </button>
                </div>
              )}
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
