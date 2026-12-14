import type { GoalForm, HabitForm, MilestoneForm, TaskForm, TrackForm } from "./types";

// ---------------------------------------------------------------- domain enums

export const PRIORITIES = ["Low", "Medium", "High"] as const;
export const GOAL_STATUSES = ["Not Started", "In Progress", "Completed", "Archived"] as const;
export const FREQUENCIES = ["Daily", "Weekly"] as const;
export const HABIT_CATEGORIES = ["Body", "Mind", "Focus", "Rest"] as const;
export const LOG_STATUSES = ["Completed", "Skipped", "Missed"] as const;
export const FOCUSES = ["Career direction", "Learning rhythm", "Habits & wellbeing", "Personal goals"] as const;
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const ONBOARDING_WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export const STREAK_MILESTONES = [3, 7, 14, 21, 30, 60, 100, 180, 365] as const;

// ---------------------------------------------------------------- UI constants

export const SIX_MONTHS_MS = 1000 * 60 * 60 * 24 * 182;

export const GOAL_FILTERS = ["All goals", "Short-term", "Long-term"] as const;
export type GoalFilter = (typeof GOAL_FILTERS)[number];

export const RESOURCE_FILTERS = ["All resources", "Articles", "Videos"] as const;
export type ResourceFilter = (typeof RESOURCE_FILTERS)[number];

export const HABIT_CATEGORY_DOTS: Record<string, string> = {
  Body: "bg-coral",
  Mind: "bg-sky",
  Focus: "bg-compass-600",
  Rest: "bg-gold",
};

export const HABIT_CATEGORY_TONES: Record<string, "mint" | "sky" | "gold" | "slate"> = {
  Body: "mint",
  Mind: "sky",
  Focus: "gold",
  Rest: "slate",
};

export const ONBOARDING_TITLES = [
  { title: "What would you like to grow next?", subtitle: "Choose one focus for your first season with Compass." },
  { title: "What does a good week look like?", subtitle: "Set the rhythm you want the app to plan around." },
  { title: "What is the first thing you want to move?", subtitle: "One intention is enough to start." },
] as const;

// ---------------------------------------------------------------- empty form states

export const EMPTY_TRACK_FORM: TrackForm = {
  title: "",
  category: "Career",
  description: "",
  status: "In Progress",
};

export const EMPTY_MILESTONE_FORM: MilestoneForm = {
  title: "",
  tag: "",
  targetDate: "",
};

export const EMPTY_GOAL_FORM: GoalForm = {
  title: "",
  pathId: "",
  category: "General",
  description: "",
  targetDate: "",
  status: "In Progress",
  priority: "Medium",
};

export const EMPTY_TASK_FORM: TaskForm = {
  title: "",
  description: "",
  dueDate: "",
  priority: "Medium",
};

export const EMPTY_HABIT_FORM: HabitForm = {
  title: "",
  frequency: "Daily",
  targetCountPerDay: "1",
  reminderTime: "",
  category: "Body",
  description: "",
};
