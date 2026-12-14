import { habitStreaks } from "./analytics";
import {
  getDb,
  type DbGoal,
  type DbHabit,
  type DbMilestone,
  type DbPath,
  type DbRecommendation,
  type DbTask,
} from "./local-db";
import type {
  Goal,
  Habit,
  Milestone,
  OnboardingProfile,
  Recommendation,
  Settings,
  Task,
  TinyWin,
  Track,
} from "./types";

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const progress = (done: number, total: number) => (total === 0 ? 0 : round2((done * 100) / total));

export function goalRow(g: DbGoal): Goal {
  const db = getDb();
  const tasks = db.tasks.filter((t) => t.goalId === g.goalId);
  const done = tasks.filter((t) => t.isCompleted).length;
  return {
    goalId: g.goalId,
    pathId: g.pathId,
    pathTitle: db.paths.find((p) => p.pathId === g.pathId)?.title ?? null,
    title: g.title,
    description: g.description,
    category: g.category,
    targetDate: g.targetDate,
    status: g.status,
    priority: g.priority,
    createdAt: g.createdAt,
    totalTasks: tasks.length,
    completedTasks: done,
    progressPercentage: progress(done, tasks.length),
  };
}

export function taskRow(t: DbTask): Task {
  return { ...t };
}

export function habitRow(h: DbHabit): Habit {
  const db = getDb();
  const s = habitStreaks(h.habitId);
  return {
    habitId: h.habitId,
    goalId: h.goalId,
    goalTitle: db.goals.find((g) => g.goalId === h.goalId)?.title ?? null,
    title: h.title,
    description: h.description,
    frequency: h.frequency,
    targetCountPerDay: h.targetCountPerDay,
    reminderTime: h.reminderTime,
    createdAt: h.createdAt,
    currentStreak: s.current,
    category: h.category,
    bestStreak: s.best,
  };
}

export function milestoneRow(m: DbMilestone, isCurrent: boolean): Milestone {
  const lessons = [...m.lessons].sort((a, b) => a.displayOrder - b.displayOrder || a.lessonId - b.lessonId);
  const done = lessons.filter((l) => l.isCompleted).length;
  return {
    milestoneId: m.milestoneId,
    pathId: m.pathId,
    title: m.title,
    description: m.description,
    displayOrder: m.displayOrder,
    status: m.status,
    tag: m.tag,
    targetDate: m.targetDate,
    completedAt: m.completedAt,
    totalLessons: lessons.length,
    completedLessons: done,
    progressPercentage: progress(done, lessons.length),
    isCurrent,
    lessons: lessons.map((l) => ({ ...l })),
  };
}

export function orderedMilestones(pathId: number): DbMilestone[] {
  return getDb()
    .milestones.filter((m) => m.pathId === pathId)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.milestoneId - b.milestoneId);
}

export function trackRow(p: DbPath): Track {
  const ms = orderedMilestones(p.pathId);
  const lessons = ms.flatMap((m) => m.lessons);
  const current = ms.find((m) => m.status !== "Completed");
  const doneLessons = lessons.filter((l) => l.isCompleted).length;
  return {
    pathId: p.pathId,
    title: p.title,
    category: p.category,
    description: p.description,
    status: p.status,
    targetCompletionDate: p.targetCompletionDate,
    nextReviewAt: p.nextReviewAt,
    tags: p.tags,
    milestoneCount: ms.length,
    completedMilestones: ms.filter((m) => m.status === "Completed").length,
    lessonCount: lessons.length,
    completedLessons: doneLessons,
    progressPercentage: progress(doneLessons, lessons.length),
    currentMilestoneId: current?.milestoneId ?? null,
    currentMilestoneTitle: current?.title ?? null,
  };
}

export function allTracks(): Track[] {
  return [...getDb().paths]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(trackRow);
}

export function recommendationRow(r: DbRecommendation): Recommendation {
  return {
    recommendationId: r.recommendationId,
    directionTitle: r.directionTitle,
    description: r.description,
    generatedAt: r.generatedAt,
    scores: r.scores,
    signals: r.signals,
    skillGaps: r.skillGaps,
    headline: r.signals.length ? `Your strongest signal is ${r.signals[0].toLowerCase()}.` : null,
    answersCount: r.answersCount,
  };
}

export function latestRec(): DbRecommendation | null {
  const list = getDb().recommendations;
  return list.length ? list[list.length - 1] : null;
}

export function tinyWinRow(w: ReturnType<typeof getDb>["tinyWins"][number]): TinyWin {
  const habit = getDb().habits.find((h) => h.habitId === w.habitId);
  return { ...w, habitTitle: habit?.title ?? null };
}

export function onboardingRow(): OnboardingProfile {
  const o = getDb().onboarding;
  return {
    focus: o.focus,
    currentStep: o.currentStep,
    weeklyFocusHoursGoal: o.weeklyFocusHoursGoal,
    preferredFocusStart: o.preferredFocusStart,
    preferredFocusEnd: o.preferredFocusEnd,
    reviewDay: o.reviewDay,
    firstGoalTitle: o.firstGoalTitle,
    firstGoalTargetDate: o.firstGoalTargetDate,
    completedAt: o.completedAt,
    isCompleted: o.completedAt !== null,
    steps: [
      { step: 1, title: "What would you like to grow next?", isComplete: o.focus !== null },
      { step: 2, title: "What does a good week look like?", isComplete: o.completedAt !== null || o.currentStep > 2 },
      { step: 3, title: "What is the first thing you want to move?", isComplete: o.completedAt !== null },
    ],
  };
}

export function settingsRow(): Settings {
  const p = getDb().profile;
  return {
    userId: 1,
    fullName: p.fullName,
    email: "",
    jobTitle: p.jobTitle,
    timezone: p.timezone,
    emailNotificationsEnabled: p.emailNotificationsEnabled,
    weeklyReviewReminderEnabled: p.weeklyReviewReminderEnabled,
    theme: p.theme,
    language: p.language,
    createdAt: p.createdAt,
  };
}
