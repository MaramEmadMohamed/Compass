"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { EMPTY_HABIT_FORM, HABIT_CATEGORY_DOTS, HABIT_CATEGORY_TONES } from "@/lib/constants";
import { computeLifestyleBalance, lastSevenDays } from "@/lib/helpers";
import type { EnergyWindow, Habit, HabitForm, HabitLog, Momentum, StreakSummary, TinyWin } from "@/lib/types";
import { PageHeader } from "@/components/shell";
import { CheckButton, ModalActions, PageErrorState } from "@/components/shared";
import { Badge, Button, Card, ErrorNote, Field, Input, Loading, Modal, Progress, Textarea, cn, formatDate, formatTime, parseDate, todayIso } from "@/components/ui";
import { IconCheck, IconFlame, IconPlus, IconSparkle, IconSun, IconTrash } from "@/components/icons";

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [streak, setStreak] = useState<StreakSummary | null>(null);
  const [windows, setWindows] = useState<EnergyWindow[]>([]);
  const [wins, setWins] = useState<TinyWin[]>([]);
  const [week, setWeek] = useState<Momentum[]>([]);
  const [logs, setLogs] = useState<Record<number, HabitLog[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<{ open: boolean; editing: Habit | null }>({ open: false, editing: null });
  const [form, setForm] = useState<HabitForm>(EMPTY_HABIT_FORM);
  const [modalError, setModalError] = useState<string | null>(null);
  const [winOpen, setWinOpen] = useState(false);
  const [winTitle, setWinTitle] = useState("");
  const [winError, setWinError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const habitList = await api.habits();
      setHabits(habitList);

      const partialErrors: string[] = [];
      const settle = <T,>(promise: Promise<T>, fallback: T | null, label: string): Promise<T | null> =>
        promise.catch((err) => {
          partialErrors.push(`${label}: ${errorMessage(err)}`);
          return fallback;
        });

      const [streakData, windowList, winList, weekData] = await Promise.all([
        settle(api.streak(), null, "Streak"),
        settle(api.energyWindows(), [], "Energy windows"),
        settle(api.tinyWins(6), [], "Tiny wins"),
        settle(api.momentumWeek(), null, "Momentum"),
      ]);
      setStreak(streakData);
      setWindows(windowList ?? []);
      setWins(winList ?? []);
      setWeek(weekData?.days ?? []);

      const entries = await Promise.all(
        habitList.map(async (habit) => {
          try {
            return [habit.habitId, await api.habitLogs(habit.habitId, 14)] as const;
          } catch (err) {
            partialErrors.push(`${habit.title}: ${errorMessage(err)}`);
            return [habit.habitId, [] as HabitLog[]] as const;
          }
        }),
      );
      setLogs(Object.fromEntries(entries));
      if (partialErrors.length) setNote(partialErrors.join(" · "));
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const days = useMemo(lastSevenDays, []);

  // Lifestyle balance: how much of each habit category was completed over the last seven days.
  const balance = useMemo(() => computeLifestyleBalance(habits, logs, days), [habits, logs, days]);

  const openCreate = () => {
    setModalError(null);
    setForm(EMPTY_HABIT_FORM);
    setModal({ open: true, editing: null });
  };

  const openEdit = (habit: Habit) => {
    setModalError(null);
    setForm({
      title: habit.title,
      frequency: habit.frequency,
      targetCountPerDay: String(habit.targetCountPerDay),
      reminderTime: habit.reminderTime ? habit.reminderTime.slice(0, 5) : "",
      category: habit.category ?? "Body",
      description: habit.description ?? "",
    });
    setModal({ open: true, editing: habit });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setModalError(null);
    const payload = {
      title: form.title,
      frequency: form.frequency,
      targetCountPerDay: Number(form.targetCountPerDay) || 1,
      reminderTime: form.reminderTime ? `${form.reminderTime}:00` : null,
      category: form.category,
      description: form.description || null,
    };
    try {
      if (modal.editing) await api.updateHabit(modal.editing.habitId, payload);
      else await api.createHabit(payload);
      setModal({ open: false, editing: null });
      await load();
    } catch (err) {
      setModalError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (habit: Habit) => {
    if (!window.confirm(`Delete the habit "${habit.title}"?`)) return;
    try {
      await api.deleteHabit(habit.habitId);
      await load();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  const toggleDone = async (habit: Habit, currentlyDone: boolean) => {
    try {
      await api.logHabit(
        habit.habitId,
        currentlyDone
          ? { completedCount: 0, status: "Skipped" }
          : { completedCount: habit.targetCountPerDay, status: "Completed" },
      );
      await load();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  const addWin = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setWinError(null);
    try {
      await api.createTinyWin({ title: winTitle });
      setWinTitle("");
      setWinOpen(false);
      await load();
    } catch (err) {
      setWinError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const removeWin = async (win: TinyWin) => {
    try {
      await api.deleteTinyWin(win.tinyWinId);
      await load();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  if (!habits) {
    return error ? (
      <PageErrorState breadcrumb="Habits & Lifestyle" title="Habits & Lifestyle" message={error} onRetry={load} />
    ) : (
      <Loading label="Loading your habits…" />
    );
  }

  const today = todayIso();
  const streakDays = streak?.currentStreakDays ?? 0;
  const nextMilestone = streak?.nextMilestoneDays ?? 0;
  const milestoneProgress = nextMilestone ? Math.round((streakDays / nextMilestone) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Habits & Lifestyle"
        title="Habits & Lifestyle"
        subtitle="Log the small things daily and watch the streak build."
        actions={
          <Button onClick={openCreate}>
            <IconPlus className="h-4 w-4" /> New habit
          </Button>
        }
      />

      {note ? <ErrorNote message={note} /> : null}

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <Card className="bg-gradient-to-br from-compass-50 to-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-ink">{streakDays} day streak</p>
              <p className="text-sm text-slate-500">
                {streakDays > 0 ? "You have shown up with steady intention." : "Log one habit today to start a streak."}
              </p>
            </div>
            <span className="rounded-xl bg-amber-50 px-3 py-2 text-center text-[11px] text-amber-700">
              <IconFlame className="mx-auto mb-0.5 h-4 w-4" />
              Next: {nextMilestone} days
            </span>
          </div>
          <div className="mt-5">
            <Progress value={milestoneProgress} tone="gold" />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400">
              <span>{streakDays}</span>
              <span>{nextMilestone} days</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Energy windows</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {windows.length === 0 ? (
              <p className="text-sm leading-relaxed text-slate-500">No energy windows yet. Add the hours you focus best and the app will plan around them.</p>
            ) : (
              windows.slice(0, 3).map((window) => (
                <div key={window.energyWindowId} className="rounded-xl bg-compass-50 p-3">
                  <p className="text-xs font-medium text-compass-700">{window.label}</p>
                  <p className="mt-1 text-sm text-ink">
                    {formatTime(window.startTime)}–{formatTime(window.endTime)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">{window.kind}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-6">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Weekly rhythm</h2>
          <p className="text-xs text-slate-500">Your habits across the last seven days.</p>

          {habits.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Add a habit to see your rhythm.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead>
                  <tr className="text-[11px] text-slate-400">
                    <th className="pb-2 text-left font-medium">Habit</th>
                    {days.map((day) => {
                      const parsed = parseDate(day);
                      return (
                        <th key={day} className="pb-2 text-center font-medium">
                          <span className="block">{parsed?.toLocaleDateString("en-GB", { weekday: "short" }) ?? day}</span>
                          <span className="block text-[10px] font-normal normal-case text-slate-400">
                            {parsed?.getDate() ?? ""}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {habits.map((habit) => {
                    const habitLogs = logs[habit.habitId] ?? [];
                    return (
                      <tr key={habit.habitId} className="border-t border-compass-50">
                        <td className="py-2.5 pr-2">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-slate-700">{habit.title}</span>
                            {habit.category ? (
                              <Badge tone={HABIT_CATEGORY_TONES[habit.category] ?? "slate"}>{habit.category}</Badge>
                            ) : null}
                          </span>
                        </td>
                        {days.map((day) => {
                          const log = habitLogs.find((entry) => entry.logDate === day);
                          const done = Boolean(
                            log && log.status === "Completed" && log.completedCount >= habit.targetCountPerDay,
                          );
                          return (
                            <td key={day} className="py-2.5 text-center">
                              <span
                                className={cn(
                                  "mx-auto flex h-5 w-5 items-center justify-center rounded-full",
                                  done
                                    ? "bg-compass-600 text-white"
                                    : day === today
                                      ? "bg-amber-50 text-gold"
                                      : "border border-dashed border-slate-300 text-transparent",
                                )}
                              >
                                {done ? <IconCheck className="h-3 w-3" /> : day === today ? <IconSun className="h-3 w-3" /> : <IconCheck className="h-3 w-3" />}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-compass-600" /> Completed
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-50 ring-1 ring-gold" /> Today
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full border border-dashed border-slate-300" /> No log
                </span>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Consistency pulse</h2>
          <p className="text-xs text-slate-500">Momentum score for the last seven days.</p>
          <div className="mt-4 flex items-end justify-between gap-2">
            {week.map((day) => {
              const height = Math.max(10, Math.round((day.score / 100) * 150));
              const isToday = day.date === today;
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] text-slate-500">{day.score}</span>
                  <div
                    className={cn("w-full max-w-[26px] rounded-t-md", isToday ? "bg-gold" : "bg-compass-600")}
                    style={{ height }}
                  />
                  <span className="text-[10px] text-slate-400">
                    {parseDate(day.date)?.toLocaleDateString("en-GB", { weekday: "narrow" }) ?? ""}
                  </span>
                </div>
              );
            })}
            {week.length === 0 ? (
              <p className="text-sm leading-relaxed text-slate-500">
                Momentum appears once you log a habit or finish a task.
              </p>
            ) : null}
          </div>
        </Card>
      </div>

      {balance ? (
        <Card className="p-6">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Lifestyle balance</h2>
          <p className="text-xs text-slate-500">A gentle view of what is getting your attention.</p>
          <div className="mt-4 flex flex-wrap items-center gap-8">
            <div className="min-w-[90px] text-center">
              <p className="text-4xl font-semibold tracking-tight text-ink">{balance.overall}%</p>
              <p className="text-xs text-slate-500">balanced</p>
            </div>
            <div className="grid min-w-[220px] flex-1 gap-2 sm:grid-cols-2">
              {balance.rows.map((row) => (
                <div key={row.category} className="flex items-center gap-3 rounded-xl bg-compass-50 px-3 py-2">
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", HABIT_CATEGORY_DOTS[row.category] ?? "bg-slate-300")} />
                  <span className="text-xs text-slate-600">{row.category}</span>
                  <span className="ml-auto text-xs font-medium text-ink">{row.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-6">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Your habits</h2>
          <ul className="mt-3 divide-y divide-compass-50">
            {habits.length === 0 ? (
              <li className="py-8 text-sm leading-relaxed text-slate-500">No habits yet. Add your first one and start a streak today.</li>
            ) : (
              habits.map((habit) => {
                const todayLog = (logs[habit.habitId] ?? []).find((log) => log.logDate === today);
                const doneToday = Boolean(
                  todayLog && todayLog.status === "Completed" && todayLog.completedCount >= habit.targetCountPerDay,
                );
                return (
                  <li key={habit.habitId} className="flex flex-wrap items-center gap-3 py-3">
                    <CheckButton
                      checked={doneToday}
                      onClick={() => toggleDone(habit, doneToday)}
                      aria-label={doneToday ? "Undo done today" : "Mark done today"}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-slate-800">{habit.title}</p>
                      <p className="text-xs text-slate-400">
                        {habit.frequency}
                        {habit.targetCountPerDay > 1 ? ` · ${habit.targetCountPerDay}x/day` : ""}
                        {habit.reminderTime ? ` · ${formatTime(habit.reminderTime)}` : ""} ·{" "}
                        {habit.currentStreak} day streak
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <button type="button" onClick={() => openEdit(habit)} className="text-slate-500 hover:text-slate-700">
                        Edit
                      </button>
                      <button type="button" onClick={() => remove(habit)} className="text-slate-400 hover:text-coral">
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-semibold tracking-tight text-ink">Tiny wins</h2>
              <p className="text-xs text-slate-500">Small evidence that the rhythm is working.</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setWinError(null);
                setWinTitle("");
                setWinOpen(true);
              }}
            >
              <IconPlus className="h-3.5 w-3.5" /> Add win
            </Button>
          </div>
          <ul className="mt-3 space-y-2">
            {wins.length === 0 ? (
              <li className="text-sm leading-relaxed text-slate-500">No tiny wins yet. Log one when you finish something small.</li>
            ) : (
              wins.map((win) => (
                <li key={win.tinyWinId} className="flex items-start gap-2 rounded-xl bg-compass-50 px-3 py-2">
                  <IconSparkle className="mt-0.5 h-4 w-4 shrink-0 text-compass-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-700">{win.title}</p>
                    <p className="text-[11px] text-slate-400">{formatDate(win.wonOn)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeWin(win)}
                    className="text-slate-400 hover:text-coral"
                    aria-label={`Delete ${win.title}`}
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>

      <Modal open={modal.open} title={modal.editing ? "Edit habit" : "New habit"} onClose={() => setModal({ open: false, editing: null })}>
        <form onSubmit={save} className="space-y-3">
          {modalError ? <ErrorNote message={modalError} /> : null}
          <Field label="Title">
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Frequency">
              <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
              </select>
            </Field>
            <Field label="Target per day">
              <Input
                type="number"
                min={1}
                value={form.targetCountPerDay}
                onChange={(e) => setForm({ ...form, targetCountPerDay: e.target.value })}
              />
            </Field>
            <Field label="Reminder time">
              <Input
                type="time"
                value={form.reminderTime}
                onChange={(e) => setForm({ ...form, reminderTime: e.target.value })}
              />
            </Field>
            <Field label="Category">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="Body">Body</option>
                <option value="Mind">Mind</option>
                <option value="Focus">Focus</option>
                <option value="Rest">Rest</option>
              </select>
            </Field>
          </div>
          <Field label="Notes">
            <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <ModalActions
            onCancel={() => setModal({ open: false, editing: null })}
            busy={busy}
            submitLabel="Save habit"
          />
        </form>
      </Modal>

      <Modal open={winOpen} title="Log a tiny win" onClose={() => setWinOpen(false)}>
        <form onSubmit={addWin} className="space-y-3">
          {winError ? <ErrorNote message={winError} /> : null}
          <Field label="What went well today?" hint="For example: finished the lab exercise without checking my phone">
            <Input
              value={winTitle}
              onChange={(e) => setWinTitle(e.target.value)}
              placeholder="One small win"
              required
            />
          </Field>
          <ModalActions onCancel={() => setWinOpen(false)} busy={busy} submitLabel="Save win" />
        </form>
      </Modal>
    </div>
  );
}
