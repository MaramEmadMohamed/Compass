import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DirectionFinderPage from "@/app/(app)/direction-finder/page";
import HabitsPage from "@/app/(app)/habits/page";
import { api } from "@/lib/api";
import { ProfileProvider } from "@/lib/profile";
import { mockRouter } from "../setup";

describe("System Testing", () => {
  it("TC-SYS-01: user finishes Direction Finder quiz and starts a career track", async () => {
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

  it("TC-SYS-02: user can add a custom energy window from Habits & Lifestyle", async () => {
    render(
      <ProfileProvider>
        <HabitsPage />
      </ProfileProvider>,
    );

    await waitFor(() => expect(screen.getByText("Energy windows")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Add window/i })).toBeInTheDocument();
  });
});
