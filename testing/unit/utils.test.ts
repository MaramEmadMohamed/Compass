import { describe, expect, it, vi } from "vitest";
import { cn, formatDate, formatShortDate, formatTime, parseDate, todayIso } from "@/lib/utils";

describe("Unit: src/lib/utils.ts", () => {
  it("cn() merges conditional classes and resolves conflicting Tailwind utilities", () => {
    expect(cn("px-4 py-2", false && "hidden", "px-6")).toBe("py-2 px-6");
  });

  it("parseDate() parses YYYY-MM-DD as local midnight without UTC day shift", () => {
    const parsed = parseDate("2026-12-14");
    expect(parsed).not.toBeNull();
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(11);
    expect(parsed?.getDate()).toBe(14);
    expect(parsed?.getHours()).toBe(0);
  });

  it("parseDate() handles null, empty, and invalid strings safely", () => {
    expect(parseDate(null)).toBeNull();
    expect(parseDate(undefined)).toBeNull();
    expect(parseDate("")).toBeNull();
    expect(parseDate("not-a-date")).toBeNull();
  });

  it("formatDate() and formatShortDate() format valid dates and handle empty/invalid inputs", () => {
    expect(formatDate(null)).toBe("No date");
    expect(formatDate("2026-12-14")).toBe("14 Dec 2026");
    expect(formatDate("invalid")).toBe("invalid");

    expect(formatShortDate(null)).toBe("");
    expect(formatShortDate("2026-12-14")).toBe("14 Dec");
  });

  it("formatTime() extracts HH:MM from HH:MM:SS strings", () => {
    expect(formatTime("09:30:00")).toBe("09:30");
    expect(formatTime(null)).toBe("");
  });

  it("todayIso() returns the local calendar date even near midnight", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 11, 14, 0, 30, 0));
      expect(todayIso()).toBe("2026-12-14");
    } finally {
      vi.useRealTimers();
    }
  });
});
