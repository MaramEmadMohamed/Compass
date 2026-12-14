import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import CareerPage from "@/app/(app)/career/page";
import DashboardPage from "@/app/(app)/dashboard/page";
import DirectionFinderPage from "@/app/(app)/direction-finder/page";
import GoalDetailPage from "@/app/(app)/goals/[id]/page";
import GoalsPage from "@/app/(app)/goals/page";
import HabitsPage from "@/app/(app)/habits/page";
import OnboardingPage from "@/app/onboarding/page";
import HomeRedirect from "@/components/home-redirect";
import { api } from "@/lib/api";
import { ProfileProvider } from "@/lib/profile";
import { mockRouter, navigationState } from "../setup";

function renderApp(ui: React.ReactNode) {
  return render(<ProfileProvider>{ui}</ProfileProvider>);
}

describe("System Tests: End-to-End User Journeys", () => {
  it("SYS-01: First visit -> 3-step Onboarding (with Zod validation) -> Dashboard & Goals reflect setup", async () => {
    const user = userEvent.setup();

    // 1. First visit at "/" redirects to "/onboarding"
    const home = renderApp(<HomeRedirect />);
    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith("/onboarding"));
    home.unmount();

    // 2. Onboarding Step 1: pick focus
    const onboarding = renderApp(<OnboardingPage />);
    await waitFor(() => expect(screen.getByText("What would you like to grow next?")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /Learning rhythm/i }));
    await user.click(screen.getByRole("button", { name: /Continue/i }));

    // 3. Onboarding Step 2: test Zod cross-field validation (end <= start) then fix
    await waitFor(() => expect(screen.getByText("What does a good week look like?")).toBeInTheDocument());
    const inputs = onboarding.container.querySelectorAll("input");
    const hoursInput = inputs[0];
    const startInput = inputs[1];
    const endInput = inputs[2];

    await user.clear(hoursInput);
    await user.type(hoursInput, "16");
    await user.clear(startInput);
    await user.type(startInput, "14:00");
    await user.clear(endInput);
    await user.type(endInput, "12:00");
    await user.click(screen.getByRole("button", { name: /Continue/i }));

    await waitFor(() =>
      expect(screen.getByText("The end time has to be after the start time.")).toBeInTheDocument(),
    );

    await user.clear(endInput);
    await user.type(endInput, "16:00");
    await user.click(screen.getByRole("button", { name: /Continue/i }));

    // 4. Onboarding Step 3: create first goal & finish
    await waitFor(() => expect(screen.getByText("What is the first thing you want to move?")).toBeInTheDocument());
    await user.type(screen.getByPlaceholderText("One thing you want to move"), "Build Compass Capstone");
    await user.click(screen.getByRole("button", { name: /Finish/i }));

    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith("/dashboard"));
    onboarding.unmount();

    // 5. Verify Dashboard and Goals reflect persisted onboarding setup
    const dashboard = renderApp(<DashboardPage />);
    await waitFor(() => expect(screen.getByText("Target 16h")).toBeInTheDocument());
    dashboard.unmount();

    renderApp(<GoalsPage />);
    await waitFor(() => expect(screen.getByText("Build Compass Capstone")).toBeInTheDocument());
  });

  it("SYS-02: Direction Finder 8-question assessment -> Start Path -> Career Roadmap milestone completion", async () => {
    const user = userEvent.setup();
    const df = renderApp(<DirectionFinderPage />);

    await waitFor(() => expect(screen.getByText("Find work that feels like you")).toBeInTheDocument());

    // Answer all 8 questions (picking first option on each step)
    for (let step = 0; step < 8; step++) {
      const optionButtons = df.container.querySelectorAll("button.rounded-2xl");
      expect(optionButtons.length).toBeGreaterThan(0);
      await user.click(optionButtons[0]);
      if (step < 7) {
        await user.click(screen.getByRole("button", { name: /Next/i }));
      } else {
        await user.click(screen.getByRole("button", { name: /See my direction/i }));
      }
    }

    await waitFor(() => expect(screen.getByText("Your direction snapshot")).toBeInTheDocument());
    expect(screen.getAllByText(/Backend Development/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Matched on/)).toBeInTheDocument();

    // Start path and verify no duplicate creation if clicked again
    await user.click(screen.getByRole("button", { name: /Start this path/i }));
    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith("/career"));
    await user.click(screen.getByRole("button", { name: /Start this path/i }));
    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledTimes(2));
    df.unmount();

    const tracks = await api.tracks();
    expect(tracks.filter((t) => t.title === "Backend Development")).toHaveLength(1);

    // Open CareerPage, add a milestone to Backend Development, and complete it
    const career = renderApp(<CareerPage />);
    await waitFor(() => expect(screen.getByText("Backend Development")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /Add milestone/i }));

    const msDialog = await screen.findByRole("dialog");
    const msInput = msDialog.querySelector("input")!;
    await user.type(msInput, "System architecture");
    await user.click(within(msDialog).getByRole("button", { name: /Add milestone/i }));

    await waitFor(() => expect(screen.getByText("System architecture")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Mark complete" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Reopen" })).toBeInTheDocument());
    career.unmount();
  });

  it("SYS-03: Full Goal -> Task -> Habit Streak -> Dashboard Consistency Loop", async () => {
    const user = userEvent.setup();

    // 1. Create a new goal in GoalsPage
    const goalsView = renderApp(<GoalsPage />);
    await waitFor(() => expect(screen.getByText("Personal Goals")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /New goal/i }));

    const titleInput = goalsView.container.ownerDocument.querySelector("form input")!;
    await user.type(titleInput, "Pass Defense");
    await user.click(goalsView.container.ownerDocument.querySelector("form button[type='submit']")!);
    await waitFor(() => expect(screen.getByText("Pass Defense")).toBeInTheDocument());
    goalsView.unmount();

    // 2. Open GoalDetailPage for "Pass Defense", add a task, complete it, and mark goal complete
    const allGoals = await api.goals();
    const defenseGoal = allGoals.find((g) => g.title === "Pass Defense")!;
    navigationState.params = { id: String(defenseGoal.goalId) };

    const detailView = renderApp(<GoalDetailPage />);
    await waitFor(() => expect(screen.getByText("Pass Defense")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /New task/i }));

    const taskInput = detailView.container.ownerDocument.querySelector("form input")!;
    await user.type(taskInput, "Prepare demo script");
    await user.click(detailView.container.ownerDocument.querySelector("form button[type='submit']")!);

    await waitFor(() => expect(screen.getByText("Prepare demo script")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Mark as done" }));
    await waitFor(() => expect(screen.getByText("100%")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Mark complete" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Reopen goal" })).toBeInTheDocument());
    detailView.unmount();

    // 3. Complete all habits on HabitsPage -> streak increments from 5 to 6
    const habitsView = renderApp(<HabitsPage />);
    await waitFor(() => expect(screen.getByText("5 day streak")).toBeInTheDocument());
    const habitCheckboxes = screen.getAllByRole("button", { name: "Mark done today" });
    for (const btn of habitCheckboxes) {
      await user.click(btn);
    }
    await waitFor(() => expect(screen.getByText("6 day streak")).toBeInTheDocument());
    habitsView.unmount();

    // 4. Dashboard reflects 6-day streak, 2 of 2 habits done, and 1 completed goal
    renderApp(<DashboardPage />);
    await waitFor(() => expect(screen.getByText("6 days")).toBeInTheDocument());
    expect(screen.getByText("2 of 2")).toBeInTheDocument();
    expect(screen.getByText(/1 completed/)).toBeInTheDocument();
  });
});
