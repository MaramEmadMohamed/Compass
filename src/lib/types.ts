// Shapes of the data the screens work with.

export interface PathItem {
  pathId: number;
  title: string;
  category: string;
  description: string | null;
  targetCompletionDate: string | null;
  status: string;
  createdAt: string;
  goalCount: number;
  nextReviewAt?: string | null;
  tags?: string[];
  milestoneCount?: number;
}

export interface Goal {
  goalId: number;
  pathId: number | null;
  pathTitle: string | null;
  title: string;
  description: string | null;
  category: string;
  targetDate: string | null;
  status: string;
  priority: string;
  createdAt: string;
  totalTasks: number;
  completedTasks: number;
  progressPercentage: number;
}

export interface Task {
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

export interface Habit {
  habitId: number;
  goalId: number | null;
  goalTitle: string | null;
  title: string;
  description: string | null;
  frequency: string;
  targetCountPerDay: number;
  reminderTime: string | null;
  createdAt: string;
  currentStreak: number;
  category?: string | null;
  bestStreak?: number;
}

export interface HabitLog {
  logId: number;
  habitId: number;
  logDate: string;
  completedCount: number;
  status: string;
  notes: string | null;
  loggedAt: string;
}

export interface StreakSummary {
  currentStreakDays: number;
  bestStreakDays: number;
  nextMilestoneDays: number;
  daysToNextMilestone: number;
  activeHabits: number;
  lastCompletedDate: string | null;
  today: string;
}

export interface EnergyWindow {
  energyWindowId: number;
  label: string;
  kind: string;
  startTime: string;
  endTime: string;
  displayOrder: number;
}

export interface TinyWin {
  tinyWinId: number;
  habitId: number | null;
  habitTitle: string | null;
  title: string;
  note: string | null;
  wonOn: string;
  createdAt: string;
}

export interface MomentumComponent {
  name: string;
  weight: number;
  achieved: number;
  points: number;
}

export interface Momentum {
  date: string;
  score: number;
  habitsCompleted: number;
  habitsDue: number;
  tasksCompleted: number;
  tasksDue: number;
  focusMinutes: number;
  focusMinutesTarget: number;
  tinyWinsCount: number;
  isSaved: boolean;
  breakdown: MomentumComponent[];
}

export interface WeeklyMomentum {
  startDate: string;
  endDate: string;
  averageScore: number;
  bestScore: number;
  days: Momentum[];
}

export interface WeeklyFocus {
  weekStart: string;
  weekEnd: string;
  totalHours: number;
  targetHours: number;
  days: { date: string; minutes: number; hours: number }[];
}

export interface GoalProgressRow {
  goalId: number;
  goalTitle: string;
  goalStatus: string;
  priority: string;
  targetDate: string | null;
  associatedPath: string | null;
  totalTasks: number;
  completedTasks: number;
  progressPercentage: number;
}

export interface TodayHabitRow {
  habitId: number;
  habitTitle: string;
  frequency: string;
  targetCountPerDay: number;
  reminderTime: string | null;
  todayCompletedCount: number;
  todayStatus: string | null;
}

export interface Lesson {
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

export interface Milestone {
  milestoneId: number;
  pathId: number;
  title: string;
  description: string | null;
  displayOrder: number;
  status: string;
  tag: string | null;
  targetDate: string | null;
  completedAt: string | null;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  isCurrent: boolean;
  lessons: Lesson[];
}

export interface MilestoneSummary {
  milestoneId: number;
  pathId: number;
  pathTitle: string;
  title: string;
  status: string;
  targetDate: string | null;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
}

export interface Track {
  pathId: number;
  title: string;
  category: string;
  description: string | null;
  status: string;
  targetCompletionDate: string | null;
  nextReviewAt: string | null;
  tags: string[];
  milestoneCount: number;
  completedMilestones: number;
  lessonCount: number;
  completedLessons: number;
  progressPercentage: number;
  currentMilestoneId: number | null;
  currentMilestoneTitle: string | null;
}

export interface TrackDetail extends Track {
  milestones: Milestone[];
}

export interface DirectionScore {
  direction: string;
  score: number;
  answers: number;
  maxScore: number;
  matchPercentage: number;
  rank: number;
}

export interface SkillGap {
  skill: string;
  currentLevel: number;
  targetLevel: number;
  gapPercentage: number;
}

export interface Recommendation {
  recommendationId: number;
  directionTitle: string;
  description: string;
  generatedAt: string;
  scores: DirectionScore[];
  signals: string[];
  skillGaps: SkillGap[];
  headline: string | null;
  answersCount: number;
}

export interface Question {
  questionId: number;
  questionText: string;
  category: string | null;
  displayOrder: number;
  options: { optionId: number; optionText: string }[];
}

export interface DashboardSummary {
  activeGoals: number;
  completedGoals: number;
  tasksDueSoon: number;
  habitsTotal: number;
  habitsDoneToday: number;
}

export interface Dashboard {
  goals: GoalProgressRow[];
  todayHabits: TodayHabitRow[];
  summary: DashboardSummary;
  latestRecommendation: Recommendation | null;
  momentum: Momentum | null;
  streak: StreakSummary | null;
  focus: WeeklyFocus | null;
  todayFocus: {
    title: string;
    subtitle: string;
    startTime: string;
    endTime: string;
    kind: string;
  } | null;
  activeTrack: Track | null;
  upcomingMilestones: MilestoneSummary[];
  recentTinyWins: TinyWin[];
}

export interface Settings {
  userId: number;
  fullName: string;
  email: string;
  jobTitle: string | null;
  timezone: string | null;
  emailNotificationsEnabled: boolean;
  weeklyReviewReminderEnabled: boolean;
  theme: string;
  language: string;
  createdAt: string;
}

export interface Resource {
  resourceId: number;
  pathId: number | null;
  pathTitle: string | null;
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

export interface OnboardingStepState {
  step: number;
  title: string;
  isComplete: boolean;
}

export interface OnboardingProfile {
  focus: string | null;
  currentStep: number;
  weeklyFocusHoursGoal: number | null;
  preferredFocusStart: string | null;
  preferredFocusEnd: string | null;
  reviewDay: string | null;
  firstGoalTitle: string | null;
  firstGoalTargetDate: string | null;
  completedAt: string | null;
  isCompleted: boolean;
  steps: OnboardingStepState[];
}

// ---------------------------------------------------------------- UI form state types

export interface TrackForm {
  title: string;
  category: string;
  description: string;
  status: string;
}

export interface MilestoneForm {
  title: string;
  tag: string;
  targetDate: string;
}

export interface GoalForm {
  title: string;
  pathId: string;
  category: string;
  description: string;
  targetDate: string;
  status: string;
  priority: string;
}

export interface TaskForm {
  title: string;
  description: string;
  dueDate: string;
  priority: string;
}

export interface HabitForm {
  title: string;
  frequency: string;
  targetCountPerDay: string;
  reminderTime: string;
  category: string;
  description: string;
}
