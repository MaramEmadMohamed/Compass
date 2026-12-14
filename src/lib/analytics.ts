import { STREAK_MILESTONES } from "./constants";
import { addDays, getDb, localDateOfIso, startOfWeek, today } from "./local-db";
import type { Momentum, MomentumComponent, StreakSummary, WeeklyFocus } from "./types";

const round2 = (n: number) => Math.round(n * 100) / 100;

export function countStreak(dates: string[]): number {
  const set = new Set(dates);
  const t = today();
  let cursor = set.has(t) ? t : addDays(t, -1);
  let streak = 0;
  while (set.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(dates: string[]): number {
  const days = Array.from(new Set(dates)).sort();
  if (days.length === 0) return 0;
  let best = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = days[i] === addDays(days[i - 1], 1) ? run + 1 : 1;
    if (run > best) best = run;
  }
  return best;
}

export function habitStreaks(habitId: number): { current: number; best: number } {
  const dates = getDb()
    .habitLogs.filter((l) => l.habitId === habitId && l.status === "Completed" && l.logDate <= today())
    .map((l) => l.logDate);
  return { current: countStreak(dates), best: bestStreak(dates) };
}

export function streakSummary(): StreakSummary {
  const db = getDb();
  const dates = Array.from(new Set(db.habitLogs.filter((l) => l.status === "Completed").map((l) => l.logDate)));
  const current = countStreak(dates);
  const best = Math.max(bestStreak(dates), current);
  const next = STREAK_MILESTONES.find((m) => m > current) ?? STREAK_MILESTONES[STREAK_MILESTONES.length - 1];
  return {
    currentStreakDays: current,
    bestStreakDays: best,
    nextMilestoneDays: next,
    daysToNextMilestone: Math.max(0, next - current),
    activeHabits: db.habits.length,
    lastCompletedDate: dates.length ? dates.sort()[dates.length - 1] : null,
    today: today(),
  };
}

export function focusTargetMinutes(): number {
  const hours = getDb().onboarding.weeklyFocusHoursGoal;
  const h = hours && hours > 0 ? hours : 14;
  return Math.max(30, Math.round((h * 60) / 7));
}

export function momentumFor(date: string): Momentum {
  const db = getDb();
  const target = focusTargetMinutes();
  const habits = db.habits;
  let daily = habits.filter((h) => h.frequency === "Daily");
  if (daily.length === 0) daily = habits;
  const dayLogs = db.habitLogs.filter((l) => l.logDate === date);
  const habitsDone = daily.filter((h) =>
    dayLogs.some((l) => l.habitId === h.habitId && l.status === "Completed" && l.completedCount >= h.targetCountPerDay),
  ).length;

  const tasksDone = db.tasks.filter((t) => t.completedAt && localDateOfIso(t.completedAt) === date).length;
  const tasksDue = db.tasks.filter(
    (t) => t.dueDate && (t.dueDate === date || (t.dueDate < date && !t.isCompleted)),
  ).length;
  const focusMinutes = db.focusSessions.filter((s) => s.date === date).reduce((sum, s) => sum + s.minutes, 0);
  const wins = db.tinyWins.filter((w) => w.wonOn === date).length;

  const comp = (name: string, weight: number, achieved: number): MomentumComponent => ({
    name,
    weight,
    achieved: round2(achieved),
    points: Math.round(weight * achieved),
  });

  const breakdown: MomentumComponent[] = [];
  if (daily.length > 0) breakdown.push(comp("Habits", 40, habitsDone / daily.length));
  if (tasksDue > 0) breakdown.push(comp("Tasks", 25, Math.min(1, tasksDone / tasksDue)));
  if (target > 0) breakdown.push(comp("Focus time", 20, Math.min(1, focusMinutes / target)));
  breakdown.push(comp("Tiny wins", 15, Math.min(1, wins)));

  const totalWeight = breakdown.reduce((s, c) => s + c.weight, 0);
  const points = breakdown.reduce((s, c) => s + c.points, 0);
  const score = totalWeight === 0 ? 0 : Math.round((100 * points) / totalWeight);

  return {
    date,
    score: Math.min(100, Math.max(0, score)),
    habitsCompleted: habitsDone,
    habitsDue: daily.length,
    tasksCompleted: tasksDone,
    tasksDue,
    focusMinutes,
    focusMinutesTarget: target,
    tinyWinsCount: wins,
    isSaved: false,
    breakdown,
  };
}

export function weeklyFocus(): WeeklyFocus {
  const db = getDb();
  const start = startOfWeek(today());
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    const minutes = db.focusSessions.filter((s) => s.date === date).reduce((sum, s) => sum + s.minutes, 0);
    return { date, minutes, hours: Math.round((minutes / 60) * 10) / 10 };
  });
  const goal = db.onboarding.weeklyFocusHoursGoal;
  return {
    weekStart: start,
    weekEnd: addDays(start, 6),
    totalHours: Math.round((days.reduce((s, d) => s + d.minutes, 0) / 60) * 10) / 10,
    targetHours: goal && goal > 0 ? goal : 14,
    days,
  };
}
