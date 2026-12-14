import { describe, expect, it, vi } from "vitest";
import {
  averageProgress,
  computeCategoryMomentum,
  computeLifestyleBalance,
  greeting,
  horizonOf,
  lastSevenDays,
} from "@/lib/helpers";
import type { Dashboard, Goal, Habit, HabitLog } from "@/lib/types";
import { addDays, today } from "@/lib/local-db";

describe("Unit: src/lib/helpers.ts", () => {
  it("greeting() returns morning, afternoon, or evening based on local hour", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 11, 14, 9, 0, 0));
      expect(greeting()).toBe("Good morning");
      vi.setSystemTime(new Date(2026, 11, 14, 15, 0, 0));
      expect(greeting()).toBe("Good afternoon");
      vi.setSystemTime(new Date(2026, 11, 14, 21, 0, 0));
      expect(greeting()).toBe("Good evening");
    } finally {
      vi.useRealTimers();
    }
  });

  it("averageProgress() averages active goals and falls back to 100 or 0 cleanly", () => {
    const base = {
      todayHabits: [],
      summary: { activeGoals: 0, completedGoals: 0, tasksDueSoon: 0, habitsTotal: 0, habitsDoneToday: 0 },
      latestRecommendation: null,
      momentum: null,
      streak: null,
      focus: null,
      todayFocus: null,
      activeTrack: null,
      upcomingMilestones: [],
      recentTinyWins: [],
    };
    const empty: Dashboard = { ...base, goals: [] };
    expect(averageProgress(empty)).toBe(0);

    const mixed: Dashboard = {
      ...base,
      goals: [
        { goalId: 1, goalTitle: "A", goalStatus: "In Progress", priority: "High", targetDate: null, associatedPath: null, totalTasks: 2, completedTasks: 1, progressPercentage: 50 },
        { goalId: 2, goalTitle: "B", goalStatus: "In Progress", priority: "Low", targetDate: null, associatedPath: null, totalTasks: 4, completedTasks: 3, progressPercentage: 75 },
        { goalId: 3, goalTitle: "C", goalStatus: "Completed", priority: "Low", targetDate: null, associatedPath: null, totalTasks: 1, completedTasks: 1, progressPercentage: 100 },
      ],
    };
    expect(averageProgress(mixed)).toBe(63);
  });

  it("horizonOf() classifies goals within 6 months as Short-term and others as Long-term", () => {
    const mkGoal = (targetDate: string | null): Goal => ({
      goalId: 1,
      pathId: null,
      pathTitle: null,
      title: "G",
      description: null,
      category: "General",
      targetDate,
      status: "In Progress",
      priority: "Medium",
      createdAt: "",
      totalTasks: 0,
      completedTasks: 0,
      progressPercentage: 0,
    });
    expect(horizonOf(mkGoal(addDays(today(), 30)))).toBe("Short-term");
    expect(horizonOf(mkGoal(addDays(today(), 250)))).toBe("Long-term");
    expect(horizonOf(mkGoal(null))).toBe("Long-term");
  });

  it("computeCategoryMomentum() groups top 4 categories by average progress", () => {
    const goals: Goal[] = [
      { goalId: 1, pathId: null, pathTitle: null, title: "1", description: null, category: "Career", targetDate: null, status: "In Progress", priority: "High", createdAt: "", totalTasks: 2, completedTasks: 1, progressPercentage: 50 },
      { goalId: 2, pathId: null, pathTitle: null, title: "2", description: null, category: "Career", targetDate: null, status: "Completed", priority: "High", createdAt: "", totalTasks: 2, completedTasks: 2, progressPercentage: 100 },
      { goalId: 3, pathId: null, pathTitle: null, title: "3", description: null, category: "Health", targetDate: null, status: "In Progress", priority: "Low", createdAt: "", totalTasks: 4, completedTasks: 1, progressPercentage: 25 },
    ];
    expect(computeCategoryMomentum(goals)).toEqual([
      { category: "Career", value: 75 },
      { category: "Health", value: 25 },
    ]);
  });

  it("lastSevenDays() and computeLifestyleBalance() compute 7-day completion percentages", () => {
    const days = lastSevenDays();
    expect(days).toHaveLength(7);
    expect(days[6]).toBe(today());

    const habits: Habit[] = [
      { habitId: 1, goalId: null, goalTitle: null, title: "Gym", description: null, frequency: "Daily", targetCountPerDay: 1, reminderTime: null, createdAt: "", currentStreak: 0, category: "Body" },
    ];
    const logs: Record<number, HabitLog[]> = {
      1: [
        { logId: 1, habitId: 1, logDate: days[6], completedCount: 1, status: "Completed", notes: null, loggedAt: "" },
        { logId: 2, habitId: 1, logDate: days[5], completedCount: 1, status: "Completed", notes: null, loggedAt: "" },
      ],
    };
    const balance = computeLifestyleBalance(habits, logs, days);
    expect(balance?.overall).toBe(29);
    expect(balance?.rows).toEqual([{ category: "Body", value: 29 }]);
  });
});
