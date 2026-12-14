import { describe, expect, it } from "vitest";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

describe("Unit Testing", () => {
  it("UT-01: formatDate() formats YYYY-MM-DD in local readable format", () => {
    expect(formatDate("2026-12-14")).toBe("14 Dec 2026");
  });

  it("UT-02: formatDate() returns 'No date' for null input", () => {
    expect(formatDate(null)).toBe("No date");
  });

  it("UT-03: focusSessionsLog() saves a valid 25-minute focus session", async () => {
    const session = await api.focusSessionsLog(25, "Study");
    expect(session.minutes).toBe(25);
  });

  it("UT-04: focusSessionsLog() rejects 0 minutes outside 1..600 range", async () => {
    await expect(api.focusSessionsLog(0)).rejects.toThrow("Minutes must be between 1 and 600.");
  });

  it("UT-05: createGoal() rejects empty/whitespace goal titles", async () => {
    await expect(api.createGoal({ title: "   " })).rejects.toThrow("Title is required.");
  });

  it("UT-06: createHabit() rejects invalid frequency enum values", async () => {
    await expect(api.createHabit({ title: "Read", frequency: "Hourly" })).rejects.toThrow(
      "Frequency must be one of: Daily, Weekly.",
    );
  });
});
