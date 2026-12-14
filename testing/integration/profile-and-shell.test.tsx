import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AppLayout from "@/app/(app)/layout";
import { getDb } from "@/lib/local-db";
import { ProfileProvider, useProfile } from "@/lib/profile";
import { navigationState } from "../setup";

function ProfileProbe() {
  const { name, ready, setName } = useProfile();
  return (
    <div>
      <span data-testid="ready">{String(ready)}</span>
      <span data-testid="name">{name}</span>
      <button type="button" onClick={() => setName("Ahmed Samy")}>
        Rename
      </button>
    </div>
  );
}

describe("Integration: ProfileProvider + AppLayout + AppShell", () => {
  it("ProfileProvider loads seeded profile name and persists updates via api.updateMe", async () => {
    const user = userEvent.setup();
    render(
      <ProfileProvider>
        <ProfileProbe />
      </ProfileProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));
    expect(screen.getByTestId("name")).toHaveTextContent("Maram Emad");

    await user.click(screen.getByRole("button", { name: "Rename" }));
    expect(screen.getByTestId("name")).toHaveTextContent("Ahmed Samy");
    await waitFor(() => expect(getDb().profile.fullName).toBe("Ahmed Samy"));
  });

  it("AppLayout renders AppShell navigation with aria-current on active route and handles reset", async () => {
    const user = userEvent.setup();
    navigationState.pathname = "/goals";
    window.localStorage.setItem("compass.onboardingSeen", "1");

    // Mock window.location.href assignment cleanly without jsdom navigation error
    const originalLocation = window.location;
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, href: "" },
    });

    try {
      render(
        <ProfileProvider>
          <AppLayout>
            <div>Main Content</div>
          </AppLayout>
        </ProfileProvider>,
      );

      await waitFor(() => expect(screen.getByText("Main Content")).toBeInTheDocument());
      const activeLinks = screen.getAllByRole("link", { name: "Personal Goals" });
      expect(activeLinks.some((el) => el.getAttribute("aria-current") === "page")).toBe(true);

      await user.click(screen.getByRole("button", { name: "Reset sample data" }));
      expect(window.confirm).toHaveBeenCalledTimes(1);
      expect(window.localStorage.getItem("compass.onboardingSeen")).toBeNull();
      expect(window.location.href).toBe("/");
    } finally {
      Object.defineProperty(window, "location", { configurable: true, value: originalLocation });
    }
  });

  it("useProfile() throws descriptive error when used outside ProfileProvider", () => {
    const consoleErr = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ProfileProbe />)).toThrow("useProfile must be used inside ProfileProvider");
    consoleErr.mockRestore();
  });
});
