"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, errorMessage } from "@/lib/api";
import { ONBOARDING_TITLES, ONBOARDING_WEEKDAYS } from "@/lib/constants";
import { ONBOARDING_STEP_FIELDS, onboardingSchema, type OnboardingValues } from "@/lib/schemas";
import { Button, Card, ErrorNote, Field, Input, cn } from "@/components/ui";
import {
  IconArrowRight,
  IconCareer,
  IconCheck,
  IconChevronLeft,
  IconCompass,
  IconGoals,
  IconHabits,
} from "@/components/icons";

const FOCUS_CARDS = [
  { value: "Career direction", title: "Career direction", hint: "Find momentum in your work", Icon: IconCareer },
  { value: "Learning rhythm", title: "Learning rhythm", hint: "Make space for a skill that matters", Icon: IconCompass },
  { value: "Habits & wellbeing", title: "Habits & wellbeing", hint: "Build a rhythm that supports you", Icon: IconHabits },
  { value: "Personal goals", title: "Personal goals", hint: "Keep the meaningful things in view", Icon: IconGoals },
];

export default function OnboardingPage() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [focus, setFocus] = useState("Career direction");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const {
    register,
    getValues,
    reset,
    trigger,
    formState: { errors },
  } = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      hours: 10,
      reviewDay: "Friday",
      start: "09:00",
      end: "11:00",
      goalTitle: "",
      goalDate: "",
    },
  });

  useEffect(() => {
    window.localStorage.setItem("compass.onboardingSeen", "1");
    let alive = true;
    (async () => {
      try {
        const profile = await api.onboarding();
        if (!alive) return;
        if (profile.isCompleted) {
          router.replace("/dashboard");
          return;
        }
        reset({
          hours: profile.weeklyFocusHoursGoal || 10,
          reviewDay: profile.reviewDay || "Friday",
          start: profile.preferredFocusStart ? profile.preferredFocusStart.slice(0, 5) : "09:00",
          end: profile.preferredFocusEnd ? profile.preferredFocusEnd.slice(0, 5) : "11:00",
          goalTitle: profile.firstGoalTitle || "",
          goalDate: profile.firstGoalTargetDate || "",
        });
        if (profile.focus) setFocus(profile.focus);
        if (profile.currentStep) setStep(Math.min(Math.max(profile.currentStep, 1), 3));
      } catch {
        // No saved answers yet: keep the defaults so the steps still render.
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [router, reset]);

  const next = async () => {
    setError(null);

    const fields = ONBOARDING_STEP_FIELDS[step] ?? [];
    if (fields.length) {
      const valid = await trigger(fields);
      if (!valid) return;
    }

    const values = getValues();
    setBusy(true);
    try {
      if (step === 1) {
        await api.saveOnboardingStep({ step: 1, focus });
        setStep(2);
      } else if (step === 2) {
        await api.saveOnboardingStep({
          step: 2,
          weeklyFocusHoursGoal: Number(values.hours) || 10,
          preferredFocusStart: `${values.start}:00`,
          preferredFocusEnd: `${values.end}:00`,
          reviewDay: values.reviewDay,
        });
        setStep(3);
      } else {
        await api.saveOnboardingStep({
          step: 3,
          firstGoalTitle: (values.goalTitle ?? "").trim() || null,
          firstGoalTargetDate: values.goalDate || null,
          complete: true,
        });
        router.push("/dashboard");
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-compass-50 text-sm text-slate-500">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-compass-50">
      <div className="mx-auto flex min-h-screen max-w-[900px] flex-col px-4 py-5 sm:px-8">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-compass-600 text-white">
              <IconCompass className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-ink">Compass</span>
          </Link>
          <Link href="/dashboard" className="text-xs text-slate-500 hover:text-slate-700">
            Skip for now
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <Card className="w-full max-w-2xl p-6 sm:p-9">
            <div className="flex items-center gap-3">
              <p className="text-[11px] font-semibold text-compass-600">
                Step {step} of 3
              </p>
              <div className="flex flex-1 items-center gap-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="flex flex-1 items-center gap-2">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                        n < step
                          ? "bg-compass-600 text-white"
                          : n === step
                            ? "bg-compass-600 text-white"
                            : "bg-compass-50 text-slate-400",
                      )}
                    >
                      {n < step ? <IconCheck className="h-3 w-3" /> : n}
                    </span>
                    {n < 3 ? (
                      <span className={cn("h-px flex-1", n < step ? "bg-compass-300" : "bg-compass-100")} />
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <h1 className="mt-6 text-[26px] font-semibold leading-tight tracking-tight text-ink sm:text-[28px]">{ONBOARDING_TITLES[step - 1].title}</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-500">{ONBOARDING_TITLES[step - 1].subtitle}</p>

            {step === 1 ? (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {FOCUS_CARDS.map(({ value, title, hint, Icon }) => {
                  const active = focus === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setFocus(value)}
                      className={cn(
                        "rounded-2xl border p-4 text-left transition",
                        active
                          ? "border-compass-400 bg-compass-50"
                          : "border-compass-100 bg-white hover:border-compass-200",
                      )}
                    >
                      <div className="flex items-start justify-between">
                        <span
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-xl",
                            active ? "bg-compass-600 text-white" : "bg-compass-50 text-compass-600",
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        {active ? (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-compass-600 text-white">
                            <IconCheck className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
                      <p className="mt-1 text-xs text-slate-500">{hint}</p>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {step === 2 ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label="Focus hours per week" error={errors.hours?.message}>
                  <Input
                    type="number"
                    min={1}
                    max={168}
                    aria-invalid={errors.hours ? true : undefined}
                    {...register("hours", { valueAsNumber: true })}
                  />
                </Field>
                <Field label="Weekly review day" error={errors.reviewDay?.message}>
                  <select aria-invalid={errors.reviewDay ? true : undefined} {...register("reviewDay")}>
                    {ONBOARDING_WEEKDAYS.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Best focus starts" error={errors.start?.message}>
                  <Input type="time" aria-invalid={errors.start ? true : undefined} {...register("start")} />
                </Field>
                <Field label="Best focus ends" error={errors.end?.message}>
                  <Input type="time" aria-invalid={errors.end ? true : undefined} {...register("end")} />
                </Field>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field
                  label="First intention"
                  hint={errors.goalTitle?.message ? undefined : "For example: publish my first case study"}
                  error={errors.goalTitle?.message}
                >
                  <Input
                    placeholder="One thing you want to move"
                    aria-invalid={errors.goalTitle ? true : undefined}
                    {...register("goalTitle")}
                  />
                </Field>
                <Field
                  label="Target date"
                  hint={errors.goalDate?.message ? undefined : "Optional"}
                  error={errors.goalDate?.message}
                >
                  <Input type="date" aria-invalid={errors.goalDate ? true : undefined} {...register("goalDate")} />
                </Field>
              </div>
            ) : null}

            {error ? <div className="mt-5"><ErrorNote message={error} /></div> : null}

            <div className="mt-7 flex items-center justify-between">
              <Button
                variant="ghost"
                type="button"
                onClick={() => (step === 1 ? router.push("/dashboard") : setStep(step - 1))}
              >
                <IconChevronLeft className="h-4 w-4" /> {step === 1 ? "Skip" : "Back"}
              </Button>
              <Button type="button" onClick={next} disabled={busy}>
                {busy ? "Saving…" : step === 3 ? "Finish" : "Continue"} <IconArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <p className="mt-5 text-center text-[11px] text-slate-400">You can change this anytime.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
