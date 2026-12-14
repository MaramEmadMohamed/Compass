import { describe, expect, it } from "vitest";
import {
  addDays,
  dateKey,
  getDb,
  localDateOfIso,
  newId,
  resetDb,
  startOfWeek,
  today,
  weekdayOf,
} from "@/lib/local-db";

describe("Unit: src/lib/local-db.ts", () => {
  it("dateKey() and addDays() format and shift local calendar dates accurately", () => {
    expect(dateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("startOfWeek() always resolves to Monday of that week", () => {
    // 2026-12-14 is Monday; 2026-12-20 is Sunday
    expect(startOfWeek("2026-12-14")).toBe("2026-12-14");
    expect(startOfWeek("2026-12-17")).toBe("2026-12-14");
    expect(startOfWeek("2026-12-20")).toBe("2026-12-14");
  });

  it("weekdayOf() and localDateOfIso() compute expected local day indices", () => {
    expect(weekdayOf("2026-12-14")).toBe(1); // Monday
    expect(weekdayOf("2026-12-13")).toBe(0); // Sunday
    const iso = new Date(2026, 5, 10, 15, 0, 0).toISOString();
    expect(localDateOfIso(iso)).toBe("2026-06-10");
  });

  it("getDb() seeds initial data and persists to localStorage", () => {
    const db = getDb();
    expect(db.version).toBe(1);
    expect(db.profile.fullName).toBe("Maram Emad");
    expect(db.paths.length).toBeGreaterThan(0);
    expect(db.milestones.length).toBe(5);
    expect(db.habits.length).toBe(2);
    expect(window.localStorage.getItem("compass.local.v1")).not.toBeNull();
  });

  it("getDb() recovers gracefully from corrupted JSON in localStorage after resetDb()", () => {
    window.localStorage.setItem("compass.local.v1", "{bad-json");
    resetDb();
    const db = getDb();
    expect(db.version).toBe(1);
    expect(db.goals.length).toBe(1);
    expect(today()).toBe(dateKey(new Date()));
  });

  it("newId() monotonically increments across calls", () => {
    const first = newId();
    const second = newId();
    expect(second).toBe(first + 1);
  });
});
