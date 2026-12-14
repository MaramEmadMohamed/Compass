import { describe, expect, it } from "vitest";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

describe("Unit Testing", () => {
  it("TC-UNIT-01: formatDate() formats valid dates and handles null", () => {
    expect(formatDate("2026-12-14")).toBe("14 Dec 2026");
    expect(formatDate(null)).toBe("No date");
  });

  it("TC-UNIT-02: focusSessionsLog() accepts valid minutes and rejects invalid values", async () => {
    const session = await api.focusSessionsLog(25, "Study");
    expect(session.minutes).toBe(25);
    await expect(api.focusSessionsLog(0)).rejects.toThrow("Minutes must be between 1 and 600.");
  });
});
