import { describe, expect, it } from "vitest";
import { ApiError, api, errorMessage, fieldError } from "@/lib/api";

describe("Unit: src/lib/api.ts validation & error helpers", () => {
  it("errorMessage() and fieldError() extract messages cleanly", () => {
    const err = new ApiError("Title is required.", 400, { title: "Title is required." });
    expect(errorMessage(err)).toBe("Title is required.");
    expect(fieldError(err, "TITLE")).toBe("Title is required.");
    expect(fieldError(err, "missing")).toBeNull();
    expect(errorMessage(new Error("Boom"))).toBe("Boom");
    expect(errorMessage("unknown")).toBe("Something went wrong. Please try again.");
  });

  it("updateMe() trims valid names and rejects empty or >120 char names", async () => {
    await expect(api.updateMe({ fullName: "   " })).rejects.toThrow("Enter your name.");
    await expect(api.updateMe({ fullName: "a".repeat(121) })).rejects.toThrow("Use 120 characters or fewer.");
    await expect(api.updateMe({ fullName: "  Nour Ali  " })).resolves.toEqual({ fullName: "Nour Ali" });
  });

  it("createPath() validates title and status enum (case-insensitive)", async () => {
    await expect(api.createPath({ title: " ", category: "Career" })).rejects.toThrow("Title is required.");
    await expect(
      api.createPath({ title: "Backend", category: "Career", status: "InvalidStatus" }),
    ).rejects.toThrow("Status must be one of:");

    const created = await api.createPath({ title: "  Frontend  ", category: "Career", status: "in progress" });
    expect(created.title).toBe("Frontend");
    expect(created.status).toBe("In Progress");
  });

  it("createGoal() validates title, priority, and non-existent pathId", async () => {
    await expect(api.createGoal({ title: "" })).rejects.toThrow("Title is required.");
    await expect(api.createGoal({ title: "Valid", pathId: 999999 })).rejects.toThrow("That path does not exist.");
    await expect(api.createGoal({ title: "Valid", priority: "Urgent" })).rejects.toThrow("Priority must be one of:");
  });

  it("createHabit() validates frequency and category enums and clamps targetCountPerDay", async () => {
    await expect(api.createHabit({ title: "Read", frequency: "Hourly" })).rejects.toThrow("Frequency must be one of:");
    await expect(api.createHabit({ title: "Read", category: "Work" })).rejects.toThrow("Category must be one of:");

    const habit = await api.createHabit({ title: "Read", frequency: "daily", category: "mind", targetCountPerDay: 0 });
    expect(habit.frequency).toBe("Daily");
    expect(habit.category).toBe("Mind");
    expect(habit.targetCountPerDay).toBe(1);
  });

  it("focusSessionsLog() enforces 1..600 minute bounds", async () => {
    await expect(api.focusSessionsLog(0)).rejects.toThrow("Minutes must be between 1 and 600.");
    await expect(api.focusSessionsLog(601)).rejects.toThrow("Minutes must be between 1 and 600.");
    const session = await api.focusSessionsLog(25, " Deep work ");
    expect(session.minutes).toBe(25);
    expect(session.label).toBe("Deep work");
  });

  it("createTinyWin() validates non-empty title", async () => {
    await expect(api.createTinyWin({ title: "   " })).rejects.toThrow("Title is required.");
  });

  it("submitAnswers() rejects empty arrays and mismatched questionId/optionId pairs", async () => {
    await expect(api.submitAnswers([])).rejects.toThrow("Answer at least one question.");
    await expect(api.submitAnswers([{ questionId: 1, optionId: 999 }])).rejects.toThrow(
      "Option 999 does not belong to question 1.",
    );
  });
});
