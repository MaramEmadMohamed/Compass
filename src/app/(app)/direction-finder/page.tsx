"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import type { Question, Recommendation } from "@/lib/types";
import { PageHeader } from "@/components/shell";
import { CompassRose, PageErrorState } from "@/components/shared";
import { Badge, Button, Card, ErrorNote, Loading, Progress, cn } from "@/components/ui";
import { IconArrowRight, IconCareer, IconCheck, IconChevronLeft, IconCompass, IconSparkle } from "@/components/icons";

export default function DirectionFinderPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<Recommendation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const list = await api.questions();
      setQuestions(list.sort((a, b) => a.displayOrder - b.displayOrder));
      try {
        const latest = await api.latestRecommendation();
        setResult(latest);
      } catch {
        setResult(null);
      }
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const retake = () => {
    setResult(null);
    setAnswers({});
    setStep(0);
    setNote(null);
  };

  const submit = async () => {
    if (!questions) return;
    setBusy(true);
    setError(null);
    try {
      const payload = questions
        .filter((q) => answers[q.questionId] !== undefined)
        .map((q) => ({ questionId: q.questionId, optionId: answers[q.questionId] }));
      const recommendation = await api.submitAnswers(payload);
      setResult(recommendation);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const startPath = async () => {
    if (!result) return;
    setCreating(true);
    setNote(null);
    try {
      const existing = await api.tracks();
      const duplicate = existing.some((t) => t.title.toLowerCase() === result.directionTitle.toLowerCase());
      if (!duplicate) {
        await api.createPath({
          title: result.directionTitle,
          category: "Career",
          description: result.description,
          status: "In Progress",
        });
      }
      router.push("/career");
    } catch (err) {
      setNote(errorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  if (error && !questions) {
    return (
      <PageErrorState
        breadcrumb="Direction Finder"
        title="Find work that feels like you"
        message={error}
        onRetry={load}
      />
    );
  }

  if (!questions) return <Loading label="Loading the questions…" />;
  if (questions.length === 0) {
    return (
      <PageErrorState
        breadcrumb="Direction Finder"
        title="Find work that feels like you"
        message="No questions are available right now."
        onRetry={load}
      />
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Direction Finder › Results"
          title="Your direction snapshot"
          subtitle="A clear starting point for the work that fits your natural strengths."
          actions={<Button variant="secondary" onClick={retake}>Retake the quiz</Button>}
        />
        {note ? <ErrorNote message={note} /> : null}

        <Card className="p-6">
          <div className="flex justify-end">
            <Badge>Direction match</Badge>
          </div>
          <CompassRose />
          <div className="mt-2 text-center">
            <p className="text-2xl font-semibold text-ink">
              {result.directionTitle}{" "}
              <span className="text-compass-600">{result.scores[0]?.matchPercentage ?? 0}%</span>
            </p>
            <p className="mt-1 text-sm text-slate-500">Based on your {result.answersCount} answers</p>
            {result.headline ? <p className="mt-1 text-sm text-slate-500">{result.headline}</p> : null}
            {result.description ? (
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">{result.description}</p>
            ) : null}
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="p-6">
            <h2 className="text-[17px] font-semibold tracking-tight text-ink">Recommended paths</h2>
            <p className="text-xs text-slate-500">Directions that fit your signals.</p>
            <ul className="mt-4 space-y-3">
              {result.scores.slice(0, 3).map((score, index) => (
                <li
                  key={score.direction}
                  className={cn(
                    "rounded-2xl border p-4",
                    index === 0 ? "border-compass-300 bg-compass-50/60" : "border-slate-200",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                          index === 0 ? "bg-compass-600 text-white" : "bg-compass-50 text-compass-600",
                        )}
                      >
                        {index === 0 ? (
                          <IconCareer className="h-4 w-4" />
                        ) : index === 1 ? (
                          <IconCompass className="h-4 w-4" />
                        ) : (
                          <IconSparkle className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                      <p className="text-sm font-medium text-slate-800">{score.direction}</p>
                      <p className="text-xs text-slate-500">
                        {index === 0 ? "Strong match for your answers" : `Rank ${score.rank} of ${result.scores.length}`}
                      </p>
                      </div>
                    </div>
                    {index === 0 ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-compass-600 text-white">
                        <IconCheck className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={score.matchPercentage} tone={index === 0 ? "green" : "sky"} />
                    <span className="w-10 shrink-0 text-right text-xs font-medium text-slate-600">
                      {score.matchPercentage}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="text-[17px] font-semibold tracking-tight text-ink">Why it fits</h2>
            <p className="text-xs text-slate-500">Signals we found in your reflection.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {result.signals.length === 0 ? (
                <span className="text-sm text-slate-500">No signals stored for this result.</span>
              ) : (
                result.signals.map((signal) => <Badge key={signal}>{signal}</Badge>)
              )}
            </div>

            <h3 className="mt-6 text-sm font-semibold text-ink">Skill gaps to close</h3>
            <ul className="mt-3 space-y-3">
              {result.skillGaps.length === 0 ? (
                <li className="text-sm text-slate-500">No skill gaps stored for this result.</li>
              ) : (
                result.skillGaps.map((gap) => (
                  <li key={gap.skill}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="text-slate-700">{gap.skill}</span>
                      <span className="text-xs text-slate-500">
                        {gap.currentLevel}% of {gap.targetLevel}%
                      </span>
                    </div>
                    <Progress value={gap.currentLevel} tone="sky" className="mt-1.5 h-1.5" />
                  </li>
                ))
              )}
            </ul>
          </Card>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button onClick={startPath} disabled={creating}>
            {creating ? "Creating…" : "Start this path"} <IconArrowRight className="h-4 w-4" />
          </Button>
          <span className="inline-flex items-center rounded-xl bg-compass-100 px-4 py-2.5 text-sm text-compass-700">
            Saved to your history
          </span>
        </div>
      </div>
    );
  }

  const question = questions[step];
  const selected = question ? answers[question.questionId] : undefined;
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round((answeredCount / questions.length) * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Direction Finder"
        title="Find work that feels like you"
        subtitle="A few thoughtful questions to help you choose your next direction."
      />

      <Card className="overflow-hidden">
        <div className="border-b border-compass-50 px-6 py-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Reflection in progress</span>
            <span>
              Step {step + 1} of {questions.length} · {progress}%
            </span>
          </div>
          <div className="mt-2 flex gap-1.5">
            {questions.map((q, index) => (
              <span
                key={q.questionId}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  index <= step ? "bg-compass-600" : "bg-compass-100",
                )}
              />
            ))}
          </div>
        </div>

        <div className="px-6 py-6">
          <h2 className="text-xl font-semibold text-ink">{question?.questionText}</h2>
          {question?.category ? <p className="mt-1 text-xs text-slate-400">{question.category}</p> : null}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {question?.options.map((option) => {
              const active = selected === option.optionId;
              return (
                <button
                  key={option.optionId}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [question.questionId]: option.optionId }))}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition",
                    active
                      ? "border-compass-500 bg-compass-50 ring-1 ring-compass-200"
                      : "border-slate-200 hover:border-compass-300",
                  )}
                >
                  <span className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                        active ? "border-compass-600 bg-compass-600 text-white" : "border-slate-300 text-transparent",
                      )}
                    >
                      <IconCheck className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-sm text-slate-800">{option.optionText}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-compass-50 bg-compass-50/40 px-6 py-4">
          <p className="text-xs text-slate-400">You can change your answer later</p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              <IconChevronLeft className="h-4 w-4" /> Back
            </Button>
            {step < questions.length - 1 ? (
              <Button onClick={() => setStep((s) => Math.min(questions.length - 1, s + 1))} disabled={selected === undefined}>
                Next <IconArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={submit} disabled={busy || answeredCount === 0}>
                {busy ? "Scoring…" : "See my direction"} <IconArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>

      {error ? <ErrorNote message={error} /> : null}
    </div>
  );
}
