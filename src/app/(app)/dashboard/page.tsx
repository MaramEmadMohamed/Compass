"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, errorMessage } from "@/lib/api";
import { averageProgress, greeting } from "@/lib/helpers";
import type { Dashboard, WeeklyMomentum } from "@/lib/types";
import { useProfile } from "@/lib/profile";
import { PageHeader } from "@/components/shell";
import { CheckButton, PageErrorState, StatCard } from "@/components/shared";
import { Button, Card, ErrorNote, Loading, Modal, Progress, cn, formatShortDate, formatTime, parseDate, todayIso } from "@/components/ui";
import { IconArrowRight, IconClock, IconFlame, IconPlus, IconSparkle, IconSun } from "@/components/icons";

export default function DashboardPage() {
  const { name } = useProfile();
  const [data, setData] = useState<Dashboard | null>(null);
  const [week, setWeek] = useState<WeeklyMomentum | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyHabit, setBusyHabit] = useState<number | null>(null);
  const [busyFocus, setBusyFocus] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [focusNote, setFocusNote] = useState<string | null>(null);
  const [weekNote, setWeekNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const dashboard = await api.dashboard();
      setData(dashboard);
      try {
        setWeek(await api.momentumWeek());
        setWeekNote(null);
      } catch (err) {
        setWeek(null);
        setWeekNote(errorMessage(err));
      }
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleHabit = async (habitId: number, target: number, currentlyDone: boolean) => {
    setBusyHabit(habitId);
    try {
      await api.logHabit(
        habitId,
        currentlyDone
          ? { completedCount: 0, status: "Skipped" }
          : { completedCount: Math.max(1, target), status: "Completed" },
      );
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyHabit(null);
    }
  };

  const logFocus = async () => {
    setBusyFocus(true);
    try {
      await api.focusSessionsLog(25);
      setFocusNote("Logged 25 minutes of focus.");
      await load();
    } catch (err) {
      setFocusNote(errorMessage(err));
    } finally {
      setBusyFocus(false);
    }
  };

  const firstName = (name || "there").split(" ")[0];

  if (error && !data) {
    return <PageErrorState breadcrumb="Dashboard" title={`${greeting()}, ${firstName}`} message={error} onRetry={load} />;
  }

  if (!data) return <Loading label="Loading your dashboard…" />;

  const { summary, todayHabits, streak, focus, todayFocus, activeTrack, upcomingMilestones, latestRecommendation } = data;
  const habitsDone = summary.habitsDoneToday;
  const maxScore = Math.max(100, ...(week?.days.map((d) => d.score) ?? [100]));

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Dashboard"
        title={`${greeting()}, ${firstName}`}
        subtitle="Here is what to do next, and how far you have come."
        actions={
          <>
            <span className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500 sm:inline">
              This week
            </span>
            <Button onClick={() => setQuickOpen(true)}>
              <IconPlus className="h-4 w-4" /> Quick add
            </Button>
          </>
        }
      />

      {error ? <ErrorNote message={error} onRetry={load} /> : null}

      <div className="relative overflow-hidden rounded-3xl bg-compass-600 px-6 py-8 text-white sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-16 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute right-10 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full border border-white/20" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-[11px] font-medium text-ink">
          <IconSparkle className="h-3.5 w-3.5" /> Today’s focus
        </span>
        <h2 className="mt-4 max-w-xl text-[26px] font-semibold leading-[1.15] tracking-tight sm:text-[32px] text-white">
          {todayFocus?.title ?? "Protect one honest hour of focus."}
        </h2>
        <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/85">
          {todayFocus?.subtitle ?? "Pick the moment you have the most energy and give it to the work that matters."}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={logFocus}
            disabled={busyFocus}
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-ink transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {busyFocus ? "Logging…" : "Log 25 min focus"} <IconArrowRight className="h-4 w-4" />
          </button>
          <Link href="/habits" className="text-xs font-medium text-white underline decoration-white/50 underline-offset-2">
            See energy windows
          </Link>
        </div>
        {focusNote ? <p className="mt-3 text-xs text-white/90">{focusNote}</p> : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<IconSparkle className="h-4 w-4" />}
          tint="bg-compass-50 text-compass-600"
          label="Current career track"
          value={activeTrack?.title ?? "No track yet"}
          foot={activeTrack ? `${activeTrack.progressPercentage}% of lessons done` : "Create one in Career & Learning"}
        />
        <StatCard
          icon={<IconFlame className="h-4 w-4" />}
          tint="bg-red-50 text-coral"
          label="Active goals progress"
          value={`${averageProgress(data)}%`}
          foot={`${summary.activeGoals} active · ${summary.completedGoals} completed`}
          progress={averageProgress(data)}
        />
        <StatCard
          icon={<IconFlame className="h-4 w-4" />}
          tint="bg-amber-50 text-amber-600"
          label="Daily habit streak"
          value={`${streak?.currentStreakDays ?? 0} days`}
          foot={`Best: ${streak?.bestStreakDays ?? 0} days`}
        />
        <StatCard
          icon={<IconClock className="h-4 w-4" />}
          tint="bg-cyan-50 text-cyan-600"
          label="Weekly focus hours"
          value={`${focus?.totalHours ?? 0}h`}
          foot={`Target ${focus?.targetHours ?? 14}h`}
          progress={focus && focus.targetHours ? Math.round((focus.totalHours / focus.targetHours) * 100) : 0}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold tracking-tight text-ink">Today’s habit checklist</h2>
            <span className="text-xs text-slate-400">
              {habitsDone} of {summary.habitsTotal}
            </span>
          </div>
          <ul className="mt-3 divide-y divide-compass-50">
            {todayHabits.length === 0 ? (
              <li className="py-6 text-sm text-slate-500">
                Nothing to tick off yet. Add a habit and it appears here every day.{" "}
                <Link href="/habits" className="font-medium text-compass-700 underline">
                  Add your first one
                </Link>
                .
              </li>
            ) : (
              todayHabits.slice(0, 5).map((habit) => {
                const done = habit.todayCompletedCount >= habit.targetCountPerDay;
                return (
                  <li key={habit.habitId} className="flex items-center gap-3 py-3">
                    <CheckButton
                      checked={done}
                      onClick={() => toggleHabit(habit.habitId, habit.targetCountPerDay, done)}
                      disabled={busyHabit === habit.habitId}
                      aria-label={done ? "Undo completion" : "Mark done"}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm text-slate-800">
                        {habit.habitTitle}
                        {habit.reminderTime ? ` — ${formatTime(habit.reminderTime)}` : ""}
                      </p>
                      <p className="text-xs text-slate-400">
                        {done ? "Done today" : `${habit.todayCompletedCount} of ${habit.targetCountPerDay} today`}
                      </p>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </Card>

        <Card className="p-6">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Active learning roadmap</h2>
          {activeTrack ? (
            <>
              <p className="mt-1 text-sm text-slate-500">{activeTrack.title}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {activeTrack.completedMilestones} of {activeTrack.milestoneCount} milestones
                </span>
                <span className="font-medium text-compass-700">{activeTrack.progressPercentage}%</span>
              </div>
              <Progress value={activeTrack.progressPercentage} className="mt-2" />
              <p className="mt-4 text-[11px] text-slate-400">Next milestone</p>
              <p className="text-sm font-medium text-slate-800">
                {activeTrack.currentMilestoneTitle ?? "All milestones complete"}
              </p>
              <Link
                href="/career"
                className="mt-3 inline-flex rounded-lg bg-compass-50 px-3 py-1.5 text-xs font-medium text-compass-700"
              >
                Continue
              </Link>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No learning track yet. Pick one and it will show your next milestone here.{" "}
              <Link href="/career" className="font-medium text-compass-700 underline">
                Create one
              </Link>
              .
            </p>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Upcoming goal milestones</h2>
          <ul className="mt-3 space-y-3">
            {upcomingMilestones.length === 0 ? (
              <li className="text-sm leading-relaxed text-slate-500">Nothing scheduled yet. Add a milestone to a track and it shows up here.</li>
            ) : (
              upcomingMilestones.map((milestone) => (
                <li key={milestone.milestoneId}>
                  <Link href="/career" className="block rounded-lg p-1 -m-1 transition hover:bg-compass-50/60">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm text-slate-800">{milestone.title}</p>
                      <span className="shrink-0 text-xs text-slate-400">{formatShortDate(milestone.targetDate)}</span>
                    </div>
                    <Progress value={milestone.progressPercentage} tone="sky" className="mt-1.5 h-1.5" />
                  </Link>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>

      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-compass-50 text-compass-600">
            <IconClock className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-800">Weekly review</p>
            <p className="text-xs text-slate-500">
              You logged {focus?.totalHours ?? 0} focus hours this week
              {todayFocus ? `, with your peak window at ${formatTime(todayFocus.startTime)}–${formatTime(todayFocus.endTime)}.` : "."}
            </p>
          </div>
        </div>
        <Link href="/habits" className="inline-flex items-center gap-1 text-sm font-medium text-compass-700">
          Open habits <IconArrowRight className="h-4 w-4" />
        </Link>
      </Card>

      {latestRecommendation ? (
        <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-slate-400">Direction finder</p>
            <p className="text-[17px] font-semibold tracking-tight text-ink">
              {latestRecommendation.directionTitle}
              <span className="ml-2 text-sm font-medium text-compass-600">
                {latestRecommendation.scores[0]?.matchPercentage ?? 0}%
              </span>
            </p>
            <p className="mt-1 text-sm text-slate-500">{latestRecommendation.headline ?? latestRecommendation.description}</p>
          </div>
          <Link href="/direction-finder" className="text-sm font-medium text-compass-700">
            View snapshot
          </Link>
        </Card>
      ) : null}

      <Card className="p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Momentum this week</h2>
          <span className="text-xs text-slate-400">Momentum score, out of 100</span>
        </div>
        <div className="mt-5 flex items-end justify-between gap-2 sm:gap-4">
          {(week?.days ?? []).map((day) => {
            const height = Math.max(10, Math.round((day.score / maxScore) * 140));
            const isToday = day.date === todayIso();
            const weekdayLabel = parseDate(day.date)?.toLocaleDateString("en-GB", { weekday: "short" }) ?? day.date;
            return (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[11px] text-slate-500">{day.score}</span>
                <div
                  className={cn("w-full max-w-[42px] rounded-t-lg", isToday ? "bg-gold" : "bg-compass-600")}
                  style={{ height }}
                />
                <span className={cn("text-[11px]", isToday ? "font-semibold text-ink" : "text-slate-400")}>
                  {weekdayLabel}
                </span>
                {isToday ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700">
                    <IconSun className="h-2.5 w-2.5" /> Today
                  </span>
                ) : null}
              </div>
            );
          })}
          {!week || week.days.length === 0 ? (
            <p className="text-sm leading-relaxed text-slate-500">
              Momentum appears once you log a habit or finish a task.
            </p>
          ) : null}
        </div>
        {weekNote ? (
          <div className="mt-4">
            <ErrorNote message={weekNote} onRetry={load} />
          </div>
        ) : null}
      </Card>

      <Modal open={quickOpen} title="Quick add" onClose={() => setQuickOpen(false)}>
        <div className="space-y-2">
          <QuickLink href="/goals" label="New goal" hint="A meaningful outcome with a date" />
          <QuickLink href="/habits" label="New habit" hint="A small repeatable action" />
          <QuickLink href="/career" label="New milestone" hint="A step on a learning track" />
        </div>
      </Modal>
    </div>
  );
}

function QuickLink({ href, label, hint }: { href: string; label: string; hint: string }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 hover:border-compass-300 hover:bg-compass-50"
    >
      <span>
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        <span className="block text-xs text-slate-500">{hint}</span>
      </span>
      <IconArrowRight className="h-4 w-4 text-slate-400" />
    </Link>
  );
}
