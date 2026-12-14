import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DashboardPage from "@/app/(app)/dashboard/page";
import { api } from "@/lib/api";
import { ProfileProvider } from "@/lib/profile";

describe("Integration Testing", () => {
  it("TC-INT-01: completing 1 of 2 tasks updates goal progress to 50%", async () => {
    const goal = await api.createGoal({ title: "Learn Testing" });
    const t1 = await api.createTask(goal.goalId, { title: "Write unit test" });
    await api.createTask(goal.goalId, { title: "Write system test" });

    await api.setTaskCompleted(t1.taskId, true);
    const updated = await api.goal(goal.goalId);

    expect(updated.completedTasks).toBe(1);
    expect(updated.totalTasks).toBe(2);
    expect(updated.progressPercentage).toBe(50);
  });

  it("TC-INT-02: DashboardPage logs 25 min focus and shows confirmation", async () => {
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
