// A tiny database that lives in the browser (localStorage). There is no backend and no account:
// everything the app shows is read from and written to this one object.

export interface DbPath {
  pathId: number;
  title: string;
  category: string;
  description: string | null;
  targetCompletionDate: string | null;
  status: string;
  createdAt: string;
  nextReviewAt: string | null;
  tags: string[];
}

export interface DbLesson {
  lessonId: number;
  milestoneId: number;
  title: string;
  description: string | null;
  displayOrder: number;
  durationMinutes: number | null;
  resourceUrl: string | null;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface DbMilestone {
  milestoneId: number;
  pathId: number;
  title: string;
  description: string | null;
  displayOrder: number;
  status: string;
  tag: string | null;
  targetDate: string | null;
  completedAt: string | null;
  lessons: DbLesson[];
}

export interface DbGoal {
  goalId: number;
  pathId: number | null;
  title: string;
  description: string | null;
  category: string;
  targetDate: string | null;
  status: string;
  priority: string;
  createdAt: string;
}

export interface DbTask {
  taskId: number;
  goalId: number;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: string;
  isCompleted: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface DbHabit {
  habitId: number;
  goalId: number | null;
  title: string;
  description: string | null;
  frequency: string;
  targetCountPerDay: number;
  reminderTime: string | null;
  category: string;
  createdAt: string;
}

export interface DbHabitLog {
  logId: number;
  habitId: number;
  logDate: string;
  completedCount: number;
  status: string;
  notes: string | null;
  loggedAt: string;
}

export interface DbTinyWin {
  tinyWinId: number;
  habitId: number | null;
  title: string;
  note: string | null;
  wonOn: string;
  createdAt: string;
}

export interface DbFocusSession {
  id: number;
  label: string | null;
  date: string; // local YYYY-MM-DD
  minutes: number;
  createdAt: string;
}

export interface DbResource {
  resourceId: number;
  pathId: number | null;
  title: string;
  url: string | null;
  type: string;
  durationMinutes: number | null;
  tag: string | null;
  notes: string | null;
  isFavorite: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface DbEnergyWindow {
  energyWindowId: number;
  label: string;
  kind: string;
  startTime: string;
  endTime: string;
  displayOrder: number;
}

export interface DbRecommendation {
  recommendationId: number;
  directionTitle: string;
  description: string;
  generatedAt: string;
  scores: {
    direction: string;
    score: number;
    answers: number;
    maxScore: number;
    matchPercentage: number;
    rank: number;
  }[];
  signals: string[];
  skillGaps: { skill: string; currentLevel: number; targetLevel: number; gapPercentage: number }[];
  answersCount: number;
}

export interface Db {
  version: 1;
  nextId: number;
  profile: {
    fullName: string;
    jobTitle: string | null;
    timezone: string | null;
    emailNotificationsEnabled: boolean;
    weeklyReviewReminderEnabled: boolean;
    theme: string;
    language: string;
    createdAt: string;
  };
  onboarding: {
    focus: string | null;
    currentStep: number;
    weeklyFocusHoursGoal: number | null;
    preferredFocusStart: string | null;
    preferredFocusEnd: string | null;
    reviewDay: string | null;
    firstGoalTitle: string | null;
    firstGoalTargetDate: string | null;
    completedAt: string | null;
  };
  paths: DbPath[];
  milestones: DbMilestone[];
  goals: DbGoal[];
  tasks: DbTask[];
  habits: DbHabit[];
  habitLogs: DbHabitLog[];
  tinyWins: DbTinyWin[];
  focusSessions: DbFocusSession[];
  resources: DbResource[];
  energyWindows: DbEnergyWindow[];
  recommendations: DbRecommendation[];
}

const KEY = "compass.local.v1";

// ---------------------------------------------------------------- dates (local time)

const pad = (n: number) => String(n).padStart(2, "0");

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function today(): string {
  return dateKey(new Date());
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return dateKey(new Date(y, m - 1, d + days));
}

export function startOfWeek(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(y, m - 1, d).getDay(); // 0 = Sunday
  return addDays(date, -((dow + 6) % 7));
}

export function weekdayOf(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

export const nowIso = () => new Date().toISOString();

export function isoDaysAgo(days: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export function localDateOfIso(iso: string): string {
  return dateKey(new Date(iso));
}

// ---------------------------------------------------------------- seed

function seed(): Db {
  let id = 1;
  const next = () => id++;
  const t = today();

  const pathId = next();
  const goalId = next();
  const nextFriday = (() => {
    const d = new Date();
    const ahead = ((5 - d.getDay() + 7) % 7) || 7;
    d.setDate(d.getDate() + ahead);
    d.setHours(16, 0, 0, 0);
    return d.toISOString();
  })();

  const lesson = (
    milestoneId: number,
    title: string,
    order: number,
    minutes: number,
    doneDaysAgo: number | null,
  ): DbLesson => ({
    lessonId: next(),
    milestoneId,
    title,
    description: null,
    displayOrder: order,
    durationMinutes: minutes,
    resourceUrl: null,
    isCompleted: doneDaysAgo !== null,
    completedAt: doneDaysAgo !== null ? isoDaysAgo(doneDaysAgo) : null,
  });

  const mkMilestone = (
    order: number,
    status: string,
    tag: string,
    title: string,
    description: string,
    lessons: [string, number, number | null][],
    extra: Partial<DbMilestone> = {},
  ): DbMilestone => {
    const milestoneId = next();
    return {
      milestoneId,
      pathId,
      title,
      description,
      displayOrder: order,
      status,
      tag,
      targetDate: null,
      completedAt: null,
      lessons: lessons.map(([lt, mins, done], i) => lesson(milestoneId, lt, i + 1, mins, done)),
      ...extra,
    };
  };

  const milestones: DbMilestone[] = [
    mkMilestone(1, "Completed", "Foundations", "Get comfortable with C#", "The language, the tooling and the debugger.", [
      ["Types, classes and records", 45, 38],
      ["LINQ and collections", 60, 35],
      ["async and await", 50, 30],
      ["Debugging in Visual Studio", 30, 26],
    ], { completedAt: isoDaysAgo(20) }),
    mkMilestone(2, "In Progress", "First API", "Build your first API", "Controllers, routing and a database behind them.", [
      ["Controllers and routing", 45, 10],
      ["EF Core and the DbContext", 60, 6],
      ["DTOs and validation", 40, null],
      ["Swagger and a real request", 30, null],
    ]),
    mkMilestone(3, "Not Started", "Security", "Add auth and real data", "JWT, password hashing and who is allowed to see what.", [
      ["Password hashing", 35, null],
      ["Issuing and validating a JWT", 50, null],
      ["Protecting an endpoint", 30, null],
      ["Ownership checks", 40, null],
    ], { targetDate: addDays(t, 14) }),
    mkMilestone(4, "Not Started", "Deployment", "Ship it to the internet", "From localhost to a URL you can send to someone.", [
      ["Publishing the API", 40, null],
      ["Connection strings and secrets", 30, null],
      ["Logging and health checks", 35, null],
    ]),
    mkMilestone(5, "Not Started", "Career clarity", "Show the work", "A README, a demo and three sentences about what you built.", [
      ["Write the README", 25, null],
      ["Record a two-minute demo", 30, null],
      ["Add it to your CV", 20, null],
    ]),
  ];

  const mkTask = (title: string, priority: string, done: boolean): DbTask => ({
    taskId: next(),
    goalId,
    title,
    description: null,
    dueDate: null,
    priority,
    isCompleted: done,
    completedAt: done ? nowIso() : null,
    createdAt: nowIso(),
  });

  const habit1 = next();
  const habit2 = next();
  const habits: DbHabit[] = [
    {
      habitId: habit1,
      goalId: null,
      title: "Gym session",
      description: "Strength or cardio, 45 minutes.",
      frequency: "Daily",
      targetCountPerDay: 1,
      reminderTime: "18:00:00",
      category: "Body",
      createdAt: nowIso(),
    },
    {
      habitId: habit2,
      goalId: null,
      title: "Study block",
      description: "One focused hour on the graduation project.",
      frequency: "Daily",
      targetCountPerDay: 2,
      reminderTime: "20:00:00",
      category: "Focus",
      createdAt: nowIso(),
    },
  ];

  const habitLogs: DbHabitLog[] = [];
  for (const h of habits) {
    for (let back = 5; back >= 1; back--) {
      habitLogs.push({
        logId: next(),
        habitId: h.habitId,
        logDate: addDays(t, -back),
        completedCount: h.targetCountPerDay,
        status: "Completed",
        notes: null,
        loggedAt: isoDaysAgo(back),
      });
    }
  }

  // Focus time earlier this week (Monday up to today).
  const monday = startOfWeek(t);
  const lengths = [90, 60, 120, 75, 90, 45];
  const focusSessions: DbFocusSession[] = [];
  lengths.forEach((minutes, i) => {
    const date = addDays(monday, i);
    if (date > t) return;
    focusSessions.push({
      id: next(),
      label: i % 2 === 0 ? "Compass project" : "Coursework",
      date,
      minutes,
      createdAt: nowIso(),
    });
  });

  const resource = (
    title: string,
    type: string,
    minutes: number,
    tag: string,
    daysAgo: number,
    opts: Partial<DbResource> = {},
  ): DbResource => ({
    resourceId: next(),
    pathId: null,
    title,
    url: null,
    type,
    durationMinutes: minutes,
    tag,
    notes: null,
    isFavorite: false,
    isCompleted: false,
    completedAt: null,
    createdAt: isoDaysAgo(daysAgo),
    ...opts,
  });

  const db: Db = {
    version: 1,
    nextId: 0, // set below
    profile: {
      fullName: "Maram Emad",
      jobTitle: null,
      timezone: "Africa/Cairo",
      emailNotificationsEnabled: true,
      weeklyReviewReminderEnabled: true,
      theme: "Light",
      language: "EN",
      createdAt: nowIso(),
    },
    onboarding: {
      focus: null,
      currentStep: 1,
      weeklyFocusHoursGoal: 14,
      preferredFocusStart: "09:00:00",
      preferredFocusEnd: "11:00:00",
      reviewDay: "Friday",
      firstGoalTitle: null,
      firstGoalTargetDate: null,
      completedAt: null,
    },
    paths: [
      {
        pathId,
        title: "Full Stack Developer",
        category: "Career",
        description: "Get from university coursework to a first full stack role.",
        targetCompletionDate: "2027-06-30",
        status: "In Progress",
        createdAt: nowIso(),
        nextReviewAt: nextFriday,
        tags: ["API design", "SQL", "Testing"],
      },
    ],
    milestones,
    goals: [
      {
        goalId,
        pathId,
        title: "Ship the Compass project",
        description: "Finish the Compass web app for the course.",
        category: "University project",
        targetDate: addDays(t, 21),
        status: "In Progress",
        priority: "High",
        createdAt: nowIso(),
      },
    ],
    tasks: [
      mkTask("Set up the project", "High", true),
      mkTask("Build the dashboard screen", "High", false),
      mkTask("Direction Finder questions", "Medium", false),
      mkTask("Write the README", "Medium", false),
    ],
    habits,
    habitLogs,
    tinyWins: [
      { tinyWinId: next(), habitId: null, title: "Took a full lunch break", note: "No laptop at the table.", wonOn: t, createdAt: nowIso() },
      { tinyWinId: next(), habitId: null, title: "Asked a question in the lab", note: null, wonOn: addDays(t, -1), createdAt: nowIso() },
    ],
    focusSessions,
    resources: [
      resource("How to design a REST API", "Article", 8, "API design", 12, {
        pathId,
        url: "https://learn.microsoft.com/aspnet/core/tutorials/first-web-api",
        isFavorite: true,
      }),
      resource("Entity Framework Core in 20 minutes", "Video", 20, "SQL", 9, {
        pathId,
        url: "https://learn.microsoft.com/ef/core/",
      }),
      resource("The quiet power of a weekly review", "Read", 12, "Sustainable habits", 5, { pathId }),
      resource("Writing tests you will keep", "Article", 10, "Testing", 2),
    ],
    energyWindows: [
      { energyWindowId: next(), label: "Peak focus", kind: "Peak focus", startTime: "09:00:00", endTime: "11:00:00", displayOrder: 1 },
      { energyWindowId: next(), label: "Reset window", kind: "Reset window", startTime: "13:00:00", endTime: "14:00:00", displayOrder: 2 },
      { energyWindowId: next(), label: "Wind down", kind: "Wind down", startTime: "21:30:00", endTime: "22:30:00", displayOrder: 3 },
    ],
    recommendations: [],
  };
  db.nextId = id;
  return db;
}

// ---------------------------------------------------------------- load / save

let cache: Db | null = null;

export function getDb(): Db {
  if (cache) return cache;
  let loaded: Db | null = null;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Db;
        if (parsed && parsed.version === 1) loaded = parsed;
      }
    } catch {
      loaded = null;
    }
  }
  cache = loaded ?? seed();
  if (!loaded) saveDb();
  return cache;
}

export function saveDb(): void {
  if (!cache || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage full or blocked: the app keeps working for this session.
  }
}

export function newId(): number {
  const db = getDb();
  return db.nextId++;
}

/** Wipes everything and starts again from the sample data. */
export function resetDb(): void {
  cache = seed();
  saveDb();
}
