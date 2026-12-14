import { describe, expect, it } from "vitest";
import { api } from "@/lib/api";
import { getDb, today } from "@/lib/local-db";

describe("Integration: api.ts <-> local-db.ts", () => {
  it("deletePath() removes track milestones and unlinks goals and resources without deleting them", async () => {
    const paths = await api.paths();
    const pathId = paths[0].pathId;

    await api.deletePath(pathId);

    const db = getDb();
    expect(db.paths).toHaveLength(0);
    expect(db.milestones).toHaveLength(0);
    expect(db.goals.length).toBeGreaterThan(0);
    expect(db.goals.every((g) => g.pathId === null)).toBe(true);
    expect(db.resources.every((r) => r.pathId === null)).toBe(true);
  });

  it("deleteGoal() cascades tasks and unlinks habits (goalId = null)", async () => {
    const goal = await api.createGoal({ title: "Build Portfolio" });
    await api.createTask(goal.goalId, { title: "Create repo" });
    const habit = await api.createHabit({ title: "Daily commit", goalId: goal.goalId });

    await api.deleteGoal(goal.goalId);

    const db = getDb();
    expect(db.goals.some((g) => g.goalId === goal.goalId)).toBe(false);
    expect(db.tasks.some((t) => t.goalId === goal.goalId)).toBe(false);
    const updatedHabit = db.habits.find((h) => h.habitId === habit.habitId);
    expect(updatedHabit?.goalId).toBeNull();
  });

  it("setLessonCompleted() and setMilestoneCompleted() synchronize milestone status and track progress", async () => {
    const path = await api.createPath({ title: "DevOps", category: "Career" });
    const milestone = await api.addMilestone(path.pathId, { title: "Containers" });
    expect(milestone.status).toBe("Not Started");

    // Seeded track has milestone 2 ("In Progress" with 2/4 lessons done)
    const seededTracks = await api.tracks();
    const fullStack = seededTracks.find((t) => t.title === "Full Stack Developer");
    expect(fullStack).toBeDefined();

    const detail = await api.track(fullStack!.pathId);
    const ms2 = detail.milestones.find((m) => m.displayOrder === 2)!;
    const pendingLessons = ms2.lessons.filter((l) => !l.isCompleted);

    // Complete remaining lessons -> milestone automatically becomes Completed
    for (const lesson of pendingLessons) {
      await api.setLessonCompleted(lesson.lessonId, true);
    }
    const afterComplete = await api.track(fullStack!.pathId);
    expect(afterComplete.milestones.find((m) => m.milestoneId === ms2.milestoneId)?.status).toBe("Completed");

    // Reopen one lesson -> milestone reverts to In Progress
    await api.setLessonCompleted(pendingLessons[0].lessonId, false);
    const afterReopen = await api.track(fullStack!.pathId);
    expect(afterReopen.milestones.find((m) => m.milestoneId === ms2.milestoneId)?.status).toBe("In Progress");

    // Mark entire milestone complete -> marks all lessons complete
    await api.setMilestoneCompleted(ms2.milestoneId, true);
    const afterMsComplete = await api.track(fullStack!.pathId);
    const completedMs = afterMsComplete.milestones.find((m) => m.milestoneId === ms2.milestoneId)!;
    expect(completedMs.status).toBe("Completed");
    expect(completedMs.lessons.every((l) => l.isCompleted)).toBe(true);
  });

  it("logHabit() upserts daily log, extends streak from 5 to 6, and increases momentum", async () => {
    const beforeMomentum = await api.momentumToday();
    const beforeStreak = await api.streak();
    expect(beforeStreak.currentStreakDays).toBe(5);

    const habits = await api.habits();
    for (const h of habits) {
      await api.logHabit(h.habitId, { completedCount: h.targetCountPerDay, status: "Completed" });
    }

    const afterStreak = await api.streak();
    const afterMomentum = await api.momentumToday();
    expect(afterStreak.currentStreakDays).toBe(6);
    expect(afterStreak.lastCompletedDate).toBe(today());
    expect(afterMomentum.habitsCompleted).toBe(habits.length);
    expect(afterMomentum.score).toBeGreaterThan(beforeMomentum.score);
  });

  it("saveOnboardingStep() creates the first goal once on completion even if called again", async () => {
    const initialGoals = (await api.goals()).length;
    await api.saveOnboardingStep({ step: 1, focus: "Career direction" });
    await api.saveOnboardingStep({
      step: 2,
      weeklyFocusHoursGoal: 12,
      preferredFocusStart: "09:00:00",
      preferredFocusEnd: "11:00:00",
      reviewDay: "Friday",
    });
    await api.saveOnboardingStep({
      step: 3,
      firstGoalTitle: "Launch portfolio",
      firstGoalTargetDate: "2027-01-15",
      complete: true,
    });
    // Calling complete again must not duplicate the goal
    await api.saveOnboardingStep({
      step: 3,
      firstGoalTitle: "Launch portfolio",
      complete: true,
    });

    const goals = await api.goals();
    expect(goals.length).toBe(initialGoals + 1);
    expect(goals.some((g) => g.title === "Launch portfolio")).toBe(true);
  });

  it("submitAnswers() ranks directions, generates skill gaps, and stores latestRecommendation()", async () => {
    const qs = await api.questions();
    const answers = qs.map((q) => ({ questionId: q.questionId, optionId: q.options[0].optionId }));
    const rec = await api.submitAnswers(answers);

    expect(rec.directionTitle).toBe("Backend Development");
    expect(rec.scores[0].rank).toBe(1);
    expect(rec.skillGaps.length).toBeGreaterThan(0);

    const latest = await api.latestRecommendation();
    expect(latest.recommendationId).toBe(rec.recommendationId);
  });
});
