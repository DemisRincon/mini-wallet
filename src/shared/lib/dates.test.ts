import { describe, expect, it } from "@jest/globals";
import { APP_TIME_ZONE, calendarDay, dayLabel, formatDateTime, formatTime } from "./dates";

// 2026-12-16 10:00 in Mexico City (UTC-6, no daylight saving since 2022).
const NOW = new Date("2026-12-16T16:00:00.000Z");

describe("dates in Mexico City time", () => {
  it("uses a fixed time zone, so server and browser always agree", () => {
    expect(APP_TIME_ZONE).toBe("America/Mexico_City");
  });

  it("takes the calendar day in Mexico City, not in UTC", () => {
    // 01:30 UTC on the 16th is still 19:30 on the 15th in Mexico City.
    expect(calendarDay(new Date("2026-12-16T01:30:00.000Z"))).toBe("2026-12-15");
    expect(calendarDay(new Date("2026-12-16T06:00:00.000Z"))).toBe("2026-12-16");
  });

  it.each([
    ["2026-12-16T15:59:00.000Z", "Hoy"],
    ["2026-12-16T06:00:00.000Z", "Hoy"], // midnight in Mexico City
    ["2026-12-16T05:59:00.000Z", "Ayer"],
    ["2026-12-15T06:00:00.000Z", "Ayer"],
    ["2026-12-15T05:59:00.000Z", "14 de diciembre"],
    ["2026-01-01T12:00:00.000Z", "1 de enero"],
    ["2025-12-31T12:00:00.000Z", "31 de diciembre de 2025"],
  ])("labels %s as %p", (iso, label) => {
    expect(dayLabel(new Date(iso), NOW)).toBe(label);
  });

  it("says 'Ayer' across a month boundary", () => {
    expect(
      dayLabel(new Date("2026-11-30T18:00:00.000Z"), new Date("2026-12-01T18:00:00.000Z")),
    ).toBe("Ayer");
  });

  it("formats the time in 24 h, Mexico City time", () => {
    expect(formatTime(new Date("2026-12-16T16:30:00.000Z"))).toBe("10:30");
    expect(formatTime(new Date("2026-12-17T00:05:00.000Z"))).toBe("18:05");
  });
});

describe("formatDateTime", () => {
  it("writes the full date and the 24-hour time in Mexico City", () => {
    expect(formatDateTime(new Date("2026-12-16T16:30:00.000Z"))).toBe(
      "16 de diciembre de 2026, 10:30",
    );
  });
});
