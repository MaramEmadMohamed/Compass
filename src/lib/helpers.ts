import { SIX_MONTHS_MS } from "./constants";
import type { Dashboard, Goal, Habit, HabitLog } from "./types";
import { parseDate, todayIso } from "./utils";

/** Returns a time-of-day greeting for the dashboard header. */
export function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Computes mean completion percentage across active (non-completed) goals. */
export function averageProgress(data: Dashboard): number {
  const rows = data.goals.filter((g) => g.goalStatus !== "Completed");
  if (rows.length === 0) return data.goals.length ? 100 : 0;
  const total = rows.reduce((sum, row) => sum + Number(row.progressPercentage ?? 0), 0);
  return Math.round(total / rows.length);
}

/** Derives short-term (<= 6 months) vs long-term horizon from a goal's target date. */
export function horizonOf(goal: Goal): "Short-term" | "Long-term" {
  const target = parseDate(goal.targetDate);
  const startToday = parseDate(todayIso());
  if (!target || !startToday) return "Long-term";
  return target.getTime() - startToday.getTime() <= SIX_MONTHS_MS ? "Short-term" : "Long-term";
}

/** Aggregates average goal completion percentage grouped by category (top 4). */
export function computeCategoryMomentum(goals: Goal[] | null): { category: string; value: number }[] {
  if (!goals || goals.length === 0) return [];
  const byCategory = new Map<string, { total: number; count: number }>();
  for (const goal of goals) {
    const key = goal.category || "General";
    const row = byCategory.get(key) ?? { total: 0, count: 0 };
    row.total += Number(goal.progressPercentage ?? 0);
    row.count += 1;
    byCategory.set(key, row);
  }
  return Array.from(byCategory.entries())
    .map(([category, row]) => ({ category, value: Math.round(row.total / row.count) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 4);
}

/** Returns YYYY-MM-DD local date keys for the trailing 7 days (oldest to today). */
export function lastSevenDays(): string[] {
  const days: string[] = [];
  const base = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
    const y = day.getFullYear();
    const m = String(day.getMonth() + 1).padStart(2, "0");
    const d = String(day.getDate()).padStart(2, "0");
    days.push(`${y}-${m}-${d}`);
  }
  return days;
}

/** Calculates 7-day completion percentage per habit category and overall balance score. */
export function computeLifestyleBalance(
  habits: Habit[] | null,
  logs: Record<number, HabitLog[]>,
  days: string[],
): { rows: { category: string; value: number }[]; overall: number } | null {
  if (!habits || habits.length === 0) return null;
  const byCategory = new Map<string, { done: number; due: number }>();
  for (const habit of habits) {
    const category = habit.category || "Body";
    const row = byCategory.get(category) ?? { done: 0, due: 0 };
    const habitLogs = logs[habit.habitId] ?? [];
    for (const day of days) {
      row.due += 1;
      const log = habitLogs.find((entry) => entry.logDate === day);
      if (log && log.status === "Completed" && log.completedCount >= habit.targetCountPerDay) row.done += 1;
    }
    byCategory.set(category, row);
  }
  const rows = Array.from(byCategory.entries())
    .map(([category, row]) => ({
      category,
      value: Math.round((row.done / Math.max(row.due, 1)) * 100),
    }))
    .sort((a, b) => b.value - a.value);
  const overall = rows.length === 0 ? 0 : Math.round(rows.reduce((sum, row) => sum + row.value, 0) / rows.length);
  return { rows, overall };
}
