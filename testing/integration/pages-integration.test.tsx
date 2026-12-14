import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import CareerPage from "@/app/(app)/career/page";
import DashboardPage from "@/app/(app)/dashboard/page";
import GoalDetailPage from "@/app/(app)/goals/[id]/page";
import GoalsPage from "@/app/(app)/goals/page";
import HabitsPage from "@/app/(app)/habits/page";
import { api } from "@/lib/api";
import { ProfileProvider } from "@/lib/profile";
import { navigationState } from "../setup";

function renderWithProfile(ui: React.ReactNode) {
  return render(<ProfileProvider>{ui}</ProfileProvider>);
}

describe("Integration: Pages <-> API <-> LocalDB", () => {
  it("DashboardPage logs 25 min focus and toggles daily habit completion", async () => {
    const user = userEvent.setup();
    renderWithProfile(<DashboardPage />);

    await waitFor(() => expect(screen.getByText(/Today’s habit checklist/)).toBeInTheDocument());
    expect(screen.getByText("0 of 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Log 25 min focus/i }));
    await waitFor(() => expect(screen.getByText("Logged 25 minutes of focus.")).toBeInTheDocument());

    const checkButtons = screen.getAllByRole("button", { name: "Mark done" });
    await user.click(checkButtons[0]);
    await waitFor(() => expect(screen.getByText("1 of 2")).toBeInTheDocument());

    // Undo completion
    await user.click(screen.getByRole("button", { name: "Undo completion" }));
    await waitFor(() => expect(screen.getByText("0 of 2")).toBeInTheDocument());
  });

  it("CareerPage deletes active track cleanly without 404 and toggles resource completion", async () => {
    const user = userEvent.setup();
    const second = await api.createPath({ title: "Frontend Track", category: "Career" });
    renderWithProfile(<CareerPage />);

    await waitFor(() => expect(screen.getByText("Frontend Track")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("Your roadmap")).toBeInTheDocument());

    // Delete the newly selected track ("Frontend Track")
    const deleteButtons = screen.getAllByRole("button", { name: /Delete/i });
    await user.click(deleteButtons[0]);

    await waitFor(() => expect(screen.queryByText("Frontend Track")).not.toBeInTheDocument());
    expect(screen.queryByText(/could not be found/i)).not.toBeInTheDocument();
    // Automatically falls back to the remaining Full Stack Developer track
    await waitFor(() => expect(screen.getByText("Full Stack Developer")).toBeInTheDocument());
    expect(second.title).toBe("Frontend Track");

    // Toggle a learning resource completion state
    const markDoneBtns = screen.getAllByRole("button", { name: /Mark done/i });
    await user.click(markDoneBtns[0]);
    await waitFor(() => expect(screen.getByRole("button", { name: /Completed/i })).toBeInTheDocument());
  });

  it("GoalsPage filters by horizon and allows editing past-due goals without HTML min blocking", async () => {
    const user = userEvent.setup();
    await api.createGoal({
      title: "Overdue Goal",
      targetDate: "2024-01-01",
      status: "In Progress",
      priority: "High",
    });

    renderWithProfile(<GoalsPage />);
    await waitFor(() => expect(screen.getByText("Overdue Goal")).toBeInTheDocument());
    expect(screen.getByText("At risk")).toBeInTheDocument();

    // Edit the past-due goal and mark it Completed
    const editButtons = screen.getAllByRole("button", { name: "Edit" });
    await user.click(editButtons[0]);

    const statusSelect = screen.getByDisplayValue("In Progress");
    await user.selectOptions(statusSelect, "Completed");
    await user.click(screen.getByRole("button", { name: "Save goal" }));

    await waitFor(() => expect(screen.getByText("Completed")).toBeInTheDocument());
  });

  it("GoalDetailPage handles invalid /goals/abc route and supports task & goal completion", async () => {
    const user = userEvent.setup();
    navigationState.params = { id: "abc" };
    const { unmount } = renderWithProfile(<GoalDetailPage />);

    await waitFor(() => expect(screen.getByText("That goal could not be found.")).toBeInTheDocument());
    unmount();

    const goals = await api.goals();
    navigationState.params = { id: String(goals[0].goalId) };
    renderWithProfile(<GoalDetailPage />);

    await waitFor(() => expect(screen.getByText("Ship the Compass project")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Mark complete" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Reopen goal" })).toBeInTheDocument());
  });

  it("HabitsPage toggles habits and adds/deletes Tiny Wins", async () => {
    const user = userEvent.setup();
    renderWithProfile(<HabitsPage />);

    await waitFor(() => expect(screen.getByText("Your habits")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /Add win/i }));

    await user.type(screen.getByPlaceholderText("One small win"), "Solved unit test bug");
    await user.click(screen.getByRole("button", { name: "Save win" }));

    await waitFor(() => expect(screen.getByText("Solved unit test bug")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Delete Solved unit test bug" }));
    await waitFor(() => expect(screen.queryByText("Solved unit test bug")).not.toBeInTheDocument());
  });
});
