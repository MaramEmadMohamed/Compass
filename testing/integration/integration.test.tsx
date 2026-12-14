import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DashboardPage from "@/app/(app)/dashboard/page";
import { api } from "@/lib/api";
import { ProfileProvider } from "@/lib/profile";

describe("Integration Testing", () => {
  it("IT-01: completing 1 of 2 tasks updates goal progressPercentage to 50%", async () => {
    const goal = await api.createGoal({ title: "Learn Testing" });
    const t1 = await api.createTask(goal.goalId, { title: "Write unit test" });
    await api.createTask(goal.goalId, { title: "Write system test" });

    await api.setTaskCompleted(t1.taskId, true);
    const updated = await api.goal(goal.goalId);

    expect(updated.completedTasks).toBe(1);
    expect(updated.totalTasks).toBe(2);
    expect(updated.progressPercentage).toBe(50);
  });

  it("IT-02: logging daily habits updates streak and increases today's Momentum score", async () => {
    const beforeMomentum = await api.momentumToday();
    const habits = await api.habits();

    for (const h of habits) {
      await api.logHabit(h.habitId, { completedCount: h.targetCountPerDay, status: "Completed" });
    }

    const afterStreak = await api.streak();
    const afterMomentum = await api.momentumToday();
    expect(afterStreak.currentStreakDays).toBe(6);
    expect(afterMomentum.score).toBeGreaterThan(beforeMomentum.score);
  });

  it("IT-03: DashboardPage integrates with api and ProfileProvider to log 25 min focus", async () => {
    const user = userEvent.setup();
    render(
      <ProfileProvider>
        <DashboardPage />
      </ProfileProvider>,
    );

    await waitFor(() => expect(screen.getByText(/Today’s habit checklist/)).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /Log 25 min focus/i }));
    await waitFor(() => expect(screen.getByText("Logged 25 minutes of focus.")).toBeInTheDocument());
  });
});
