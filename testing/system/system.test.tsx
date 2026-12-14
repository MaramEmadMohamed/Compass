import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DashboardPage from "@/app/(app)/dashboard/page";
import DirectionFinderPage from "@/app/(app)/direction-finder/page";
import GoalDetailPage from "@/app/(app)/goals/[id]/page";
import { api } from "@/lib/api";
import { ProfileProvider } from "@/lib/profile";
import { mockRouter, navigationState } from "../setup";

describe("System Testing (Aligned with Functional Requirements)", () => {
  it("TC-SYS-01 (FR-02): user completes Direction Finder quiz and starts a career track", async () => {
    const user = userEvent.setup();
    const view = render(
      <ProfileProvider>
        <DirectionFinderPage />
      </ProfileProvider>,
    );

    await waitFor(() => expect(screen.getByText("Find work that feels like you")).toBeInTheDocument());

    for (let step = 0; step < 8; step++) {
      const options = view.container.querySelectorAll("button.rounded-2xl");
      await user.click(options[0]);
      if (step < 7) {
        await user.click(screen.getByRole("button", { name: /Next/i }));
      } else {
        await user.click(screen.getByRole("button", { name: /See my direction/i }));
      }
    }

    await waitFor(() => expect(screen.getByText("Your direction snapshot")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /Start this path/i }));

    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith("/career"));
    const tracks = await api.tracks();
    expect(tracks.some((t) => t.title === "Backend Development")).toBe(true);
  });

  it("TC-SYS-02 (FR-06): completing 100% of a goal's tasks should mark it Completed on Dashboard", async () => {
    const user = userEvent.setup();

    const goal = await api.createGoal({ title: "Finish Graduation Project" });
    await api.createTask(goal.goalId, { title: "Complete final task" });
    navigationState.params = { id: String(goal.goalId) };

    const detail = render(
      <ProfileProvider>
        <GoalDetailPage />
      </ProfileProvider>,
    );

    await waitFor(() => expect(screen.getByText("Finish Graduation Project")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Mark as done" }));
    await waitFor(() => expect(screen.getByText("100%")).toBeInTheDocument());
    detail.unmount();

    render(
      <ProfileProvider>
        <DashboardPage />
      </ProfileProvider>,
    );

    await waitFor(() => expect(screen.getByText("Active goals progress")).toBeInTheDocument());
    expect(screen.getByText(/1 completed/)).toBeInTheDocument();
  });
});
