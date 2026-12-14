// The data layer. It keeps the same method names the old HTTP client had, but everything now runs in
// the browser against local-db.ts: no server, no account, no network.

import type {
  Dashboard,
  EnergyWindow,
  Goal,
  Habit,
  HabitLog,
  MilestoneSummary,
  PathItem,
  Question,
  Recommendation,
  Resource,
  Task,
  TinyWin,
  TrackDetail,
  WeeklyMomentum,
} from "./types";
import {
  addDays,
  getDb,
  newId,
  nowIso,
  saveDb,
  today,
  type DbGoal,
  type DbHabit,
  type DbMilestone,
  type DbPath,
  type DbRecommendation,
  type DbTask,
} from "./local-db";
import { DIRECTION_CATALOG, DIRECTION_QUESTIONS, FALLBACK_DESCRIPTION } from "./seed";
import {
  FOCUSES,
  FREQUENCIES,
  GOAL_STATUSES,
  HABIT_CATEGORIES,
  LOG_STATUSES,
  PRIORITIES,
  WEEKDAYS,
} from "./constants";
import { momentumFor, streakSummary, weeklyFocus } from "./analytics";
import {
  allTracks,
  goalRow,
  habitRow,
  latestRec,
  milestoneRow,
  onboardingRow,
  orderedMilestones,
  progress,
  recommendationRow,
  settingsRow,
  taskRow,
  tinyWinRow,
  trackRow,
} from "./mappers";

export class ApiError extends Error {
  status: number;
  fields: Record<string, string> | null;
  constructor(message: string, status: number, fields: Record<string, string> | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

const notFound = (what: string) => new ApiError(`That ${what} could not be found. It may have been deleted.`, 404);
const bad = (message: string) => new ApiError(message, 400);

function pick(allowed: readonly string[], value: string | null | undefined, label: string, fallback?: string): string {
  if (value === undefined || value === null || value === "") {
    if (fallback !== undefined) return fallback;
    throw bad(`${label} is required.`);
  }
  const hit = allowed.find((a) => a.toLowerCase() === value.trim().toLowerCase());
  if (!hit) throw bad(`${label} must be one of: ${allowed.join(", ")}.`);
  return hit;
}

function title(value: string | undefined | null, label = "Title", max = 200): string {
  const t = (value ?? "").trim();
  if (!t) throw new ApiError(`${label} is required.`, 400, { title: `${label} is required.` });
  if (t.length > max) throw new ApiError(`${label} must be ${max} characters or fewer.`, 400, { title: `Use ${max} characters or fewer.` });
  return t;
}

// Every call goes through here so the data is saved after each change.
function run<T>(fn: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    try {
      const result = fn();
      saveDb();
      resolve(result);
    } catch (err) {
      reject(err);
    }
  });
}

export const api = {
  // ---- profile ----
  updateMe: (body: { fullName: string }) =>
    run(() => {
      const name = (body.fullName ?? "").trim();
      if (!name) throw new ApiError("Enter your name.", 400, { fullName: "Enter your name." });
      if (name.length > 120) throw new ApiError("Use 120 characters or fewer.", 400, { fullName: "Use 120 characters or fewer." });
      getDb().profile.fullName = name;
      return { fullName: name };
    }),

  // ---- dashboard ----
  dashboard: () =>
    run((): Dashboard => {
      const db = getDb();
      const t = today();
      const goals = [...db.goals]
        .sort((a, b) => (a.targetDate ?? "9999").localeCompare(b.targetDate ?? "9999"))
        .map((g) => {
          const r = goalRow(g);
          return {
            goalId: r.goalId,
            goalTitle: r.title,
            goalStatus: r.status,
            priority: r.priority,
            targetDate: r.targetDate,
            associatedPath: r.pathTitle,
            totalTasks: r.totalTasks,
            completedTasks: r.completedTasks,
            progressPercentage: r.progressPercentage,
          };
        });

      const todayHabits = [...db.habits]
        .sort((a, b) => a.title.localeCompare(b.title))
        .map((h) => {
          const log = db.habitLogs.find((l) => l.habitId === h.habitId && l.logDate === t);
          return {
            habitId: h.habitId,
            habitTitle: h.title,
            frequency: h.frequency,
            targetCountPerDay: h.targetCountPerDay,
            reminderTime: h.reminderTime,
            todayCompletedCount: log?.completedCount ?? 0,
            todayStatus: log?.status ?? null,
          };
        });

      const soon = addDays(t, 7);
      const dueSoon = db.tasks.filter((x) => !x.isCompleted && x.dueDate && x.dueDate >= t && x.dueDate <= soon).length;
      const rec = latestRec();
      const peak = [...db.energyWindows].sort((a, b) => a.displayOrder - b.displayOrder).find((w) => w.kind === "Peak focus");
      const tracks = allTracks();
      const active =
        tracks.find((x) => x.milestoneCount > 0 && x.completedMilestones < x.milestoneCount) ??
        tracks.find((x) => x.milestoneCount > 0) ??
        null;

      const upcoming: MilestoneSummary[] = db.milestones
        .filter((m) => m.status !== "Completed")
        .sort(
          (a, b) =>
            Number(a.targetDate === null) - Number(b.targetDate === null) ||
            (a.targetDate ?? "").localeCompare(b.targetDate ?? "") ||
            a.displayOrder - b.displayOrder,
        )
        .slice(0, 3)
        .map((m) => {
          const done = m.lessons.filter((l) => l.isCompleted).length;
          return {
            milestoneId: m.milestoneId,
            pathId: m.pathId,
            pathTitle: db.paths.find((p) => p.pathId === m.pathId)?.title ?? "",
            title: m.title,
            status: m.status,
            targetDate: m.targetDate,
            totalLessons: m.lessons.length,
            completedLessons: done,
            progressPercentage: progress(done, m.lessons.length),
          };
        });

      return {
        goals,
        todayHabits,
        summary: {
          activeGoals: goals.filter((g) => g.goalStatus === "In Progress").length,
          completedGoals: goals.filter((g) => g.goalStatus === "Completed").length,
          tasksDueSoon: dueSoon,
          habitsTotal: todayHabits.length,
          habitsDoneToday: todayHabits.filter((h) => h.todayCompletedCount >= h.targetCountPerDay).length,
        },
        latestRecommendation: rec ? recommendationRow(rec) : null,
        momentum: momentumFor(t),
        streak: streakSummary(),
        focus: weeklyFocus(),
        todayFocus: peak
          ? {
              title: "Protect a 90-minute focus block.",
              subtitle: `Make the most of your peak energy window from ${peak.startTime.slice(0, 5)} to ${peak.endTime.slice(0, 5)}.`,
              startTime: peak.startTime,
              endTime: peak.endTime,
              kind: peak.kind,
            }
          : null,
        activeTrack: active,
        upcomingMilestones: upcoming,
        recentTinyWins: [...db.tinyWins]
          .sort((a, b) => b.wonOn.localeCompare(a.wonOn) || b.tinyWinId - a.tinyWinId)
          .slice(0, 3)
          .map(tinyWinRow),
      };
    }),

  // ---- paths (career tracks) ----
  paths: () =>
    run((): PathItem[] =>
      [...getDb().paths]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((p) => ({
          pathId: p.pathId,
          title: p.title,
          category: p.category,
          description: p.description,
          targetCompletionDate: p.targetCompletionDate,
          status: p.status,
          createdAt: p.createdAt,
          goalCount: getDb().goals.filter((g) => g.pathId === p.pathId).length,
          nextReviewAt: p.nextReviewAt,
          tags: p.tags,
          milestoneCount: getDb().milestones.filter((m) => m.pathId === p.pathId).length,
        })),
    ),

  createPath: (body: {
    title: string;
    category: string;
    description?: string | null;
    targetCompletionDate?: string | null;
    status?: string;
  }) =>
    run((): PathItem => {
      const p: DbPath = {
        pathId: newId(),
        title: title(body.title),
        category: (body.category ?? "").trim() || "Career",
        description: body.description?.trim() || null,
        targetCompletionDate: body.targetCompletionDate || null,
        status: pick(GOAL_STATUSES, body.status, "Status", "In Progress"),
        createdAt: nowIso(),
        nextReviewAt: null,
        tags: [],
      };
      getDb().paths.push(p);
      return { ...p, goalCount: 0, milestoneCount: 0 };
    }),

  updatePath: (
    id: number,
    body: { title: string; category: string; description?: string | null; targetCompletionDate?: string | null; status?: string },
  ) =>
    run(() => {
      const p = getDb().paths.find((x) => x.pathId === id);
      if (!p) throw notFound("track");
      p.title = title(body.title);
      p.category = (body.category ?? "").trim() || p.category;
      p.description = body.description?.trim() || null;
      p.targetCompletionDate = body.targetCompletionDate || null;
      if (body.status) p.status = pick(GOAL_STATUSES, body.status, "Status");
    }),

  deletePath: (id: number) =>
    run(() => {
      const db = getDb();
      if (!db.paths.some((p) => p.pathId === id)) throw notFound("track");
      db.paths = db.paths.filter((p) => p.pathId !== id);
      db.milestones = db.milestones.filter((m) => m.pathId !== id);
      db.goals.forEach((g) => {
        if (g.pathId === id) g.pathId = null;
      });
      db.resources.forEach((r) => {
        if (r.pathId === id) r.pathId = null;
      });
    }),

  // ---- goals ----
  goals: (query?: { status?: string; pathId?: number }) =>
    run((): Goal[] =>
      getDb()
        .goals.filter((g) => (!query?.status || g.status === query.status) && (!query?.pathId || g.pathId === query.pathId))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(goalRow),
    ),

  goal: (id: number) =>
    run((): Goal => {
      const g = getDb().goals.find((x) => x.goalId === id);
      if (!g) throw notFound("goal");
      return goalRow(g);
    }),

  createGoal: (body: {
    title: string;
    pathId?: number | null;
    description?: string | null;
    category?: string;
    targetDate?: string | null;
    status?: string;
    priority?: string;
  }) =>
    run((): Goal => {
      const db = getDb();
      if (body.pathId && !db.paths.some((p) => p.pathId === body.pathId)) throw bad("That path does not exist.");
      const g: DbGoal = {
        goalId: newId(),
        pathId: body.pathId ?? null,
        title: title(body.title),
        description: body.description?.trim() || null,
        category: (body.category ?? "").trim() || "Personal",
        targetDate: body.targetDate || null,
        status: pick(GOAL_STATUSES, body.status, "Status", "In Progress"),
        priority: pick(PRIORITIES, body.priority, "Priority", "Medium"),
        createdAt: nowIso(),
      };
      db.goals.push(g);
      return goalRow(g);
    }),

  updateGoal: (
    id: number,
    body: {
      title: string;
      pathId?: number | null;
      description?: string | null;
      category?: string;
      targetDate?: string | null;
      status?: string;
      priority?: string;
    },
  ) =>
    run(() => {
      const db = getDb();
      const g = db.goals.find((x) => x.goalId === id);
      if (!g) throw notFound("goal");
      if (body.pathId && !db.paths.some((p) => p.pathId === body.pathId)) throw bad("That path does not exist.");
      g.title = title(body.title);
      g.pathId = body.pathId ?? null;
      g.description = body.description?.trim() || null;
      if (body.category?.trim()) g.category = body.category.trim();
      g.targetDate = body.targetDate || null;
      if (body.status) g.status = pick(GOAL_STATUSES, body.status, "Status");
      if (body.priority) g.priority = pick(PRIORITIES, body.priority, "Priority");
    }),

  deleteGoal: (id: number) =>
    run(() => {
      const db = getDb();
      if (!db.goals.some((g) => g.goalId === id)) throw notFound("goal");
      db.goals = db.goals.filter((g) => g.goalId !== id);
      db.tasks = db.tasks.filter((t) => t.goalId !== id);
      db.habits.forEach((h) => {
        if (h.goalId === id) h.goalId = null;
      });
    }),

  // ---- tasks ----
  tasks: (goalId: number, completed?: boolean) =>
    run((): Task[] =>
      getDb()
        .tasks.filter((t) => t.goalId === goalId && (completed === undefined || t.isCompleted === completed))
        .sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted) || a.createdAt.localeCompare(b.createdAt))
        .map(taskRow),
    ),

  createTask: (goalId: number, body: { title: string; description?: string | null; dueDate?: string | null; priority?: string }) =>
    run((): Task => {
      const db = getDb();
      if (!db.goals.some((g) => g.goalId === goalId)) throw notFound("goal");
      const t: DbTask = {
        taskId: newId(),
        goalId,
        title: title(body.title),
        description: body.description?.trim() || null,
        dueDate: body.dueDate || null,
        priority: pick(PRIORITIES, body.priority, "Priority", "Medium"),
        isCompleted: false,
        completedAt: null,
        createdAt: nowIso(),
      };
      db.tasks.push(t);
      return taskRow(t);
    }),

  updateTask: (
    id: number,
    body: { title: string; description?: string | null; dueDate?: string | null; priority?: string; isCompleted: boolean },
  ) =>
    run(() => {
      const t = getDb().tasks.find((x) => x.taskId === id);
      if (!t) throw notFound("task");
      t.title = title(body.title);
      t.description = body.description?.trim() || null;
      t.dueDate = body.dueDate || null;
      if (body.priority) t.priority = pick(PRIORITIES, body.priority, "Priority");
      if (body.isCompleted !== t.isCompleted) {
        t.isCompleted = body.isCompleted;
        t.completedAt = body.isCompleted ? nowIso() : null;
      }
    }),

  setTaskCompleted: (id: number, isCompleted: boolean) =>
    run((): Task => {
      const t = getDb().tasks.find((x) => x.taskId === id);
      if (!t) throw notFound("task");
      t.isCompleted = isCompleted;
      t.completedAt = isCompleted ? nowIso() : null;
      return taskRow(t);
    }),

  deleteTask: (id: number) =>
    run(() => {
      const db = getDb();
      if (!db.tasks.some((t) => t.taskId === id)) throw notFound("task");
      db.tasks = db.tasks.filter((t) => t.taskId !== id);
    }),

  // ---- habits ----
  habits: () =>
    run((): Habit[] =>
      [...getDb().habits].sort((a, b) => a.title.localeCompare(b.title)).map(habitRow),
    ),

  createHabit: (body: {
    title: string;
    goalId?: number | null;
    description?: string | null;
    frequency?: string;
    targetCountPerDay?: number;
    reminderTime?: string | null;
    category?: string;
  }) =>
    run((): Habit => {
      const db = getDb();
      if (body.goalId && !db.goals.some((g) => g.goalId === body.goalId)) throw bad("That goal does not exist.");
      const h: DbHabit = {
        habitId: newId(),
        goalId: body.goalId ?? null,
        title: title(body.title),
        description: body.description?.trim() || null,
        frequency: pick(FREQUENCIES, body.frequency, "Frequency", "Daily"),
        targetCountPerDay: Math.max(1, Number(body.targetCountPerDay) || 1),
        reminderTime: body.reminderTime || null,
        category: pick(HABIT_CATEGORIES, body.category, "Category", "Body"),
        createdAt: nowIso(),
      };
      db.habits.push(h);
      return habitRow(h);
    }),

  updateHabit: (
    id: number,
    body: {
      title: string;
      goalId?: number | null;
      description?: string | null;
      frequency?: string;
      targetCountPerDay?: number;
      reminderTime?: string | null;
      category?: string;
    },
  ) =>
    run(() => {
      const db = getDb();
      const h = db.habits.find((x) => x.habitId === id);
      if (!h) throw notFound("habit");
      if (body.goalId && !db.goals.some((g) => g.goalId === body.goalId)) throw bad("That goal does not exist.");
      h.title = title(body.title);
      h.goalId = body.goalId ?? null;
      h.description = body.description?.trim() || null;
      if (body.frequency) h.frequency = pick(FREQUENCIES, body.frequency, "Frequency");
      if (body.category) h.category = pick(HABIT_CATEGORIES, body.category, "Category");
      if (body.targetCountPerDay) h.targetCountPerDay = Math.max(1, Number(body.targetCountPerDay) || 1);
      h.reminderTime = body.reminderTime || null;
    }),

  deleteHabit: (id: number) =>
    run(() => {
      const db = getDb();
      if (!db.habits.some((h) => h.habitId === id)) throw notFound("habit");
      db.habits = db.habits.filter((h) => h.habitId !== id);
      db.habitLogs = db.habitLogs.filter((l) => l.habitId !== id);
    }),

  habitLogs: (id: number, take = 30) =>
    run((): HabitLog[] => {
      const db = getDb();
      if (!db.habits.some((h) => h.habitId === id)) throw notFound("habit");
      return db.habitLogs
        .filter((l) => l.habitId === id)
        .sort((a, b) => b.logDate.localeCompare(a.logDate))
        .slice(0, Math.min(Math.max(take, 1), 365))
        .map((l) => ({ ...l }));
    }),

  logHabit: (
    id: number,
    body: { logDate?: string | null; completedCount: number; status?: string; notes?: string | null },
  ) =>
    run((): HabitLog => {
      const db = getDb();
      if (!db.habits.some((h) => h.habitId === id)) throw notFound("habit");
      const status = pick(LOG_STATUSES, body.status, "Status", "Completed");
      const logDate = body.logDate || today();
      let log = db.habitLogs.find((l) => l.habitId === id && l.logDate === logDate);
      if (!log) {
        log = { logId: newId(), habitId: id, logDate, completedCount: 0, status, notes: null, loggedAt: nowIso() };
        db.habitLogs.push(log);
      }
      log.completedCount = Math.max(0, Number(body.completedCount) || 0);
      log.status = status;
      log.notes = body.notes ?? null;
      log.loggedAt = nowIso();
      return { ...log };
    }),

  streak: () => run(() => streakSummary()),

  // ---- lifestyle ----
  energyWindows: () =>
    run((): EnergyWindow[] => [...getDb().energyWindows].sort((a, b) => a.displayOrder - b.displayOrder)),

  tinyWins: (take = 10) =>
    run((): TinyWin[] =>
      [...getDb().tinyWins]
        .sort((a, b) => b.wonOn.localeCompare(a.wonOn) || b.tinyWinId - a.tinyWinId)
        .slice(0, take)
        .map(tinyWinRow),
    ),

  createTinyWin: (body: { title: string; note?: string | null; habitId?: number | null }) =>
    run((): TinyWin => {
      const db = getDb();
      const win = {
        tinyWinId: newId(),
        habitId: body.habitId ?? null,
        title: title(body.title),
        note: body.note?.trim() || null,
        wonOn: today(),
        createdAt: nowIso(),
      };
      db.tinyWins.push(win);
      return tinyWinRow(win);
    }),

  deleteTinyWin: (id: number) =>
    run(() => {
      const db = getDb();
      if (!db.tinyWins.some((w) => w.tinyWinId === id)) throw notFound("tiny win");
      db.tinyWins = db.tinyWins.filter((w) => w.tinyWinId !== id);
    }),

  momentumWeek: () =>
    run((): WeeklyMomentum => {
      const end = today();
      const start = addDays(end, -6);
      const days = Array.from({ length: 7 }, (_, i) => momentumFor(addDays(start, i)));
      return {
        startDate: start,
        endDate: end,
        averageScore: Math.round(days.reduce((s, d) => s + d.score, 0) / days.length),
        bestScore: Math.max(...days.map((d) => d.score)),
        days,
      };
    }),

  momentumToday: () => run(() => momentumFor(today())),

  focusSessionsLog: (minutes: number, label?: string) =>
    run(() => {
      const m = Math.round(Number(minutes));
      if (!m || m < 1 || m > 600) throw bad("Minutes must be between 1 and 600.");
      const s = { id: newId(), label: label?.trim() || null, date: today(), minutes: m, createdAt: nowIso() };
      getDb().focusSessions.push(s);
      return s;
    }),

  weeklyFocus: () => run(() => weeklyFocus()),

  // ---- career & learning ----
  tracks: () => run(() => allTracks()),

  track: (pathId: number) =>
    run((): TrackDetail => {
      const p = getDb().paths.find((x) => x.pathId === pathId);
      if (!p) throw notFound("track");
      const ms = orderedMilestones(pathId);
      const currentId = ms.find((m) => m.status !== "Completed")?.milestoneId;
      return { ...trackRow(p), milestones: ms.map((m) => milestoneRow(m, m.milestoneId === currentId)) };
    }),

  addMilestone: (
    pathId: number,
    body: { title: string; description?: string | null; tag?: string | null; targetDate?: string | null },
  ) =>
    run(() => {
      const db = getDb();
      if (!db.paths.some((p) => p.pathId === pathId)) throw notFound("track");
      const order = orderedMilestones(pathId).reduce((max, m) => Math.max(max, m.displayOrder), 0) + 1;
      const m: DbMilestone = {
        milestoneId: newId(),
        pathId,
        title: title(body.title),
        description: body.description?.trim() || null,
        displayOrder: order,
        status: "Not Started",
        tag: body.tag?.trim() || null,
        targetDate: body.targetDate || null,
        completedAt: null,
        lessons: [],
      };
      db.milestones.push(m);
      return m;
    }),

  setMilestoneCompleted: (id: number, isCompleted: boolean) =>
    run(() => {
      const m = getDb().milestones.find((x) => x.milestoneId === id);
      if (!m) throw notFound("milestone");
      if (isCompleted) {
        m.status = "Completed";
        m.completedAt ??= nowIso();
        m.lessons.forEach((l) => {
          l.isCompleted = true;
          l.completedAt ??= nowIso();
        });
      } else {
        m.status = m.lessons.some((l) => l.isCompleted) ? "In Progress" : "Not Started";
        m.completedAt = null;
      }
      return m;
    }),

  setLessonCompleted: (id: number, isCompleted: boolean) =>
    run(() => {
      const m = getDb().milestones.find((x) => x.lessons.some((l) => l.lessonId === id));
      const lesson = m?.lessons.find((l) => l.lessonId === id);
      if (!m || !lesson) throw notFound("lesson");
      lesson.isCompleted = isCompleted;
      lesson.completedAt = isCompleted ? (lesson.completedAt ?? nowIso()) : null;
      const done = m.lessons.filter((l) => l.isCompleted).length;
      m.status = done === 0 ? "Not Started" : done === m.lessons.length ? "Completed" : "In Progress";
      m.completedAt = m.status === "Completed" ? (m.completedAt ?? nowIso()) : null;
      return lesson;
    }),

  // ---- direction finder ----
  questions: () =>
    run((): Question[] =>
      DIRECTION_QUESTIONS.map((q, qi) => ({
        questionId: qi + 1,
        questionText: q.text,
        category: q.category,
        displayOrder: qi + 1,
        options: q.options.map((o, oi) => ({ optionId: (qi + 1) * 100 + oi + 1, optionText: o[0] })),
      })),
    ),

  submitAnswers: (answers: { questionId: number; optionId: number }[]) =>
    run((): Recommendation => {
      if (!answers.length) throw bad("Answer at least one question.");

      // Flatten the question bank into options with ids, then keep only the chosen ones.
      const bank = DIRECTION_QUESTIONS.flatMap((q, qi) =>
        q.options.map((o, oi) => ({
          questionId: qi + 1,
          optionId: (qi + 1) * 100 + oi + 1,
          direction: o[1],
          weight: o[2],
        })),
      );
      const chosen = answers.map((a) => {
        const hit = bank.find((o) => o.optionId === a.optionId && o.questionId === a.questionId);
        if (!hit) throw bad(`Option ${a.optionId} does not belong to question ${a.questionId}.`);
        return hit;
      });
      const questionIds = Array.from(new Set(answers.map((a) => a.questionId)));

      const byDirection = new Map<string, { score: number; answers: number }>();
      for (const o of chosen) {
        const cur = byDirection.get(o.direction) ?? { score: 0, answers: 0 };
        cur.score += o.weight;
        cur.answers += 1;
        byDirection.set(o.direction, cur);
      }

      const scores = Array.from(byDirection.entries())
        .map(([direction, v]) => ({
          direction,
          score: v.score,
          answers: v.answers,
          // The best this direction could have done across the answered questions.
          maxScore: questionIds.reduce(
            (sum, qid) =>
              sum + Math.max(0, ...bank.filter((o) => o.questionId === qid && o.direction === direction).map((o) => o.weight)),
            0,
          ),
          matchPercentage: 0,
          rank: 0,
        }))
        .sort(
          (a, b) =>
            b.score - a.score ||
            b.score / b.answers - a.score / a.answers ||
            (a.direction < b.direction ? -1 : a.direction > b.direction ? 1 : 0),
        );

      scores.forEach((s, i) => {
        s.rank = i + 1;
        s.matchPercentage = s.maxScore <= 0 ? 0 : Math.round((100 * s.score) / s.maxScore);
      });

      const winner = scores[0];
      const catalog = DIRECTION_CATALOG[winner.direction];
      const body = catalog?.description ?? FALLBACK_DESCRIPTION;

      const rec: DbRecommendation = {
        recommendationId: newId(),
        directionTitle: winner.direction,
        description: `${body} (Matched on ${winner.answers} answer${winner.answers === 1 ? "" : "s"}, score ${winner.score}.)`,
        generatedAt: nowIso(),
        scores,
        signals: catalog?.signals ?? [],
        skillGaps: (catalog?.skills ?? []).map(([skill, target, weight]) => {
          const current = Math.min(100, Math.max(0, Math.round((winner.matchPercentage * weight) / 100)));
          return {
            skill,
            currentLevel: current,
            targetLevel: target,
            gapPercentage: Math.min(100, Math.max(0, target - current)),
          };
        }),
        answersCount: answers.length,
      };
      getDb().recommendations.push(rec);
      return recommendationRow(rec);
    }),

  latestRecommendation: () =>
    run((): Recommendation => {
      const r = latestRec();
      if (!r) throw new ApiError("You have not taken the Direction Finder yet.", 404);
      return recommendationRow(r);
    }),

  // ---- resources ----
  resources: (type?: string) =>
    run((): Resource[] =>
      getDb()
        .resources.filter((r) => !type || r.type === type)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => ({
          ...r,
          pathTitle: getDb().paths.find((p) => p.pathId === r.pathId)?.title ?? null,
        })),
    ),

  setResourceCompleted: (id: number, isCompleted: boolean) =>
    run((): Resource => {
      const r = getDb().resources.find((x) => x.resourceId === id);
      if (!r) throw notFound("resource");
      r.isCompleted = isCompleted;
      r.completedAt = isCompleted ? nowIso() : null;
      return { ...r, pathTitle: getDb().paths.find((p) => p.pathId === r.pathId)?.title ?? null };
    }),

  // ---- onboarding ----
  onboarding: () => run(() => onboardingRow()),

  saveOnboardingStep: (body: {
    step: number;
    focus?: string | null;
    weeklyFocusHoursGoal?: number | null;
    preferredFocusStart?: string | null;
    preferredFocusEnd?: string | null;
    reviewDay?: string | null;
    firstGoalTitle?: string | null;
    firstGoalTargetDate?: string | null;
    complete?: boolean;
  }) =>
    run(() => {
      const db = getDb();
      const o = db.onboarding;

      if (body.step === 1) {
        if (!body.focus) throw bad("Pick a focus for step 1.");
        o.focus = pick(FOCUSES, body.focus, "Focus");
      } else if (body.step === 2) {
        if (body.weeklyFocusHoursGoal) o.weeklyFocusHoursGoal = body.weeklyFocusHoursGoal;
        if (body.preferredFocusStart) o.preferredFocusStart = body.preferredFocusStart;
        if (body.preferredFocusEnd) o.preferredFocusEnd = body.preferredFocusEnd;
        if (body.reviewDay) o.reviewDay = pick(WEEKDAYS, body.reviewDay, "Review day");
      } else if (body.step === 3) {
        if (body.firstGoalTitle !== undefined) o.firstGoalTitle = body.firstGoalTitle?.trim() || null;
        if (body.firstGoalTargetDate !== undefined) o.firstGoalTargetDate = body.firstGoalTargetDate || null;
      }

      o.currentStep = o.focus === null ? 1 : body.step >= 2 ? 3 : 2;

      if (body.complete) {
        const alreadyDone = o.completedAt !== null;
        o.completedAt ??= nowIso();
        // The goal named in the last step becomes a real goal, once.
        if (!alreadyDone && o.firstGoalTitle) {
          db.goals.push({
            goalId: newId(),
            pathId: null,
            title: o.firstGoalTitle,
            description: null,
            category: o.focus ?? "Personal",
            targetDate: o.firstGoalTargetDate,
            status: "In Progress",
            priority: "Medium",
            createdAt: nowIso(),
          });
        }
      }
      return onboardingRow();
    }),

  completeOnboarding: () =>
    run(() => {
      const o = getDb().onboarding;
      if (o.focus === null) throw bad("Step 1 (focus) has not been answered yet.");
      o.completedAt ??= nowIso();
      o.currentStep = 3;
      return onboardingRow();
    }),

  // ---- settings ----
  settings: () => run(() => settingsRow()),

  updateSettings: (body: {
    jobTitle?: string | null;
    timezone?: string | null;
    emailNotificationsEnabled?: boolean;
    weeklyReviewReminderEnabled?: boolean;
    theme?: string;
    language?: string;
  }) =>
    run(() => {
      const p = getDb().profile;
      if (body.theme !== undefined) p.theme = pick(["Light", "Dark"], body.theme, "Theme");
      if (body.language !== undefined) p.language = pick(["EN", "AR"], body.language, "Language");
      if (body.timezone !== undefined) p.timezone = body.timezone?.trim() || null;
      if (body.jobTitle !== undefined) p.jobTitle = body.jobTitle?.trim() || null;
      if (body.emailNotificationsEnabled !== undefined) p.emailNotificationsEnabled = body.emailNotificationsEnabled;
      if (body.weeklyReviewReminderEnabled !== undefined) p.weeklyReviewReminderEnabled = body.weeklyReviewReminderEnabled;
      return settingsRow();
    }),
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

/** The message for one form field, when validation attached field-level errors. */
export function fieldError(error: unknown, ...names: string[]): string | null {
  if (!(error instanceof ApiError) || !error.fields) return null;
  const keys = Object.keys(error.fields);
  for (const name of names) {
    const hit = keys.find((key) => key.toLowerCase() === name.toLowerCase());
    if (hit) return error.fields[hit];
  }
  return null;
}
