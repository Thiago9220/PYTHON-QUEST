import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Lightbulb, Loader2, Play } from "lucide-react";
import PythonEditor from "@/components/PythonEditor";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getWorldById } from "@/lib/challenges";
import { getLocalizedChallenge, getLocalizedWorld } from "@/lib/i18n/localize";
import { initPython, validatePythonChallenge, type ChallengeValidation } from "@/lib/pythonEngine";
import { getAssessment } from "@/lib/progression/assessments";
import { isAssessmentPassed } from "@/lib/progression/rules";
import { progressionStrings } from "@/lib/progression/strings";
import { QuestionsPanel } from "./GameArenaComponents/modalities/QuestionsPanel";
import { ChecksPanel } from "./GameArenaComponents/modalities/ChecksPanel";

type Props = {
  assessmentId: string;
  onBack: () => void;
};

/**
 * Avaliação de proficiência de um setor. A nota vem das verificações do
 * harness _qa; não há limite de tentativas e dicas não custam nada.
 */
export default function AssessmentArena({ assessmentId, onBack }: Props) {
  const { state, dispatch } = useGame();
  const { lang } = useLanguage();
  const s = progressionStrings(lang);
  const assessment = getAssessment(assessmentId);
  const challenge = assessment?.challenge[lang];
  const rawWorld = assessment ? getWorldById(assessment.worldId) : undefined;
  const world = rawWorld ? getLocalizedWorld(rawWorld, lang) : undefined;

  const [code, setCode] = useState(challenge?.starterCode ?? "");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hintsShown, setHintsShown] = useState(0);
  const [pythonReady, setPythonReady] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ChallengeValidation | null>(null);

  // O código inicial muda com o idioma (nomes das variáveis).
  useEffect(() => {
    setCode(challenge?.starterCode ?? "");
    setResult(null);
  }, [challenge]);

  useEffect(() => {
    let alive = true;
    void initPython().then(() => alive && setPythonReady(true));
    return () => {
      alive = false;
    };
  }, []);

  if (!assessment || !challenge || !rawWorld || !world) return null;

  const questions = challenge.brief?.questions ?? [];
  const unanswered = questions.some((question) => !answers[question.id]?.trim());
  const passedBefore = isAssessmentPassed(state, assessment.id);
  const waived = rawWorld.challenges
    .filter((c) => assessment.waives.includes(c.id))
    .map((c) => getLocalizedChallenge(c, lang));

  const run = async () => {
    if (running || !pythonReady) return;
    setRunning(true);
    try {
      const validation = await validatePythonChallenge(code, challenge, lang, { answers });
      setResult(validation);
      if (validation.correct) dispatch({ type: "PASS_ASSESSMENT", assessmentId: assessment.id });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-6">
          <Button type="button" variant="ghost" onClick={onBack} className="text-slate-300 hover:bg-white/5 hover:text-white">
            <ArrowLeft aria-hidden="true" />
            {world.title}
          </Button>
          <h1 className="min-w-0 truncate text-sm font-semibold text-slate-100 sm:text-base">{challenge.title}</h1>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <section className="space-y-5" aria-label={s.assessmentTitle}>
          {passedBefore && !result?.correct && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-sm text-emerald-200">
              {s.assessmentAlreadyPassed}
            </p>
          )}
          <p className="text-sm italic leading-relaxed text-slate-300">{challenge.narrative}</p>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-100">{challenge.description}</p>

          <div>
            <h2 className="text-sm font-semibold text-slate-200">{s.assessmentCovers}</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {assessment.competencies.map((competency) => (
                <li key={competency.pt} className="rounded border border-slate-700 px-2 py-0.5 text-xs text-slate-300">
                  {competency[lang]}
                </li>
              ))}
            </ul>
          </div>

          <details className="rounded-lg border border-slate-800 px-3">
            <summary className="cursor-pointer py-2.5 text-sm font-medium text-slate-200">
              {s.assessmentWaives(waived.length)}
            </summary>
            <ul className="list-inside list-disc space-y-0.5 pb-2 text-sm text-slate-400">
              {waived.map((mission) => <li key={mission.id}>{mission.title}</li>)}
            </ul>
            <p className="pb-3 text-xs text-slate-400">{s.assessmentKeeps}</p>
          </details>

          {questions.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-semibold text-slate-200">{s.questionsTitle}</h2>
              <QuestionsPanel
                questions={questions}
                answers={answers}
                onAnswer={(id, value) => setAnswers((prev) => ({ ...prev, [id]: value }))}
                report={result?.report}
                disabled={running}
              />
            </div>
          )}

          <div className="space-y-2">
            {challenge.hints.slice(0, hintsShown).map((hint, index) => (
              <p key={hint.text} className="flex gap-2 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-sm text-amber-100">
                <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-medium">{s.hint} · {s.hintLevels[index] ?? index + 1}: </span>
                  {hint.text}
                </span>
              </p>
            ))}
            {hintsShown < challenge.hints.length && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setHintsShown((n) => n + 1)} className="text-amber-200 hover:bg-amber-400/10">
                <Lightbulb aria-hidden="true" />
                {s.hintNext(hintsShown, challenge.hints.length)}
              </Button>
            )}
          </div>
        </section>

        <section className="space-y-4" aria-label={s.output}>
          <div className="h-80 overflow-hidden rounded-xl border border-slate-800 lg:h-[26rem]">
            <PythonEditor code={code} onChange={setCode} onRun={run} isRunning={running} pythonReady={pythonReady} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={run} disabled={!pythonReady || running} className="bg-slate-100 font-semibold text-slate-950 hover:bg-white">
              {running ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Play aria-hidden="true" />}
              {!pythonReady ? s.assessmentLoading : running ? s.assessmentRunning : s.assessmentRun}
            </Button>
            {unanswered && <p className="text-xs text-slate-400">{s.assessmentPending}</p>}
          </div>

          {result && (
            <div aria-live="polite" className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              {result.correct ? (
                <div className="space-y-3">
                  <p className="flex items-center gap-2 font-semibold text-emerald-300">
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                    {challenge.brief?.consequence.title}
                  </p>
                  <p className="text-sm text-slate-300">{challenge.brief?.consequence.message}</p>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-200">{s.assessmentSkipped}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">{assessment.summary[lang]}</p>
                  </div>
                  <details className="rounded-lg border border-slate-800 px-3">
                    <summary className="cursor-pointer py-2.5 text-sm font-medium text-slate-200">{s.assessmentDebrief}</summary>
                    <p className="pb-3 text-sm leading-relaxed text-slate-300">{challenge.brief?.debrief}</p>
                  </details>
                  <Button type="button" onClick={onBack} className="bg-slate-100 font-semibold text-slate-950 hover:bg-white">
                    {s.assessmentBack}
                  </Button>
                </div>
              ) : (
                <p className="whitespace-pre-line text-sm text-slate-200">{result.feedback}</p>
              )}
              {result.output && (
                <div>
                  <h3 className="text-xs font-medium text-slate-400">{s.output}</h3>
                  <pre className="mt-1 max-h-40 overflow-auto rounded bg-slate-950 p-2 font-mono text-xs text-slate-200">{result.output}</pre>
                </div>
              )}
              {result.report && <ChecksPanel report={result.report} brief={challenge.brief} />}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
