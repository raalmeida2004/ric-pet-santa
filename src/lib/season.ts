// When the Christmas theme is offered. The rest of the site reads the same all year.
// Dates are "MM-DD" and both days are included. To change the season, edit these.
export const CHRISTMAS_START = "11-01";
export const CHRISTMAS_END = "01-06";

// Server only: call it from layouts and pages, not from "use client" files.
// CHRISTMAS_MODE in .env.local can force it "on" or "off" to offer or hide it.
export function isChristmasSeason(now: Date = new Date()): boolean {
  const mode = process.env.CHRISTMAS_MODE;
  if (mode === "on") return true;
  if (mode === "off") return false;

  const today = now.toISOString().slice(5, 10); // MM-DD, in UTC
  // The season runs over New Year, so it is "after the start OR before the end".
  return CHRISTMAS_START <= CHRISTMAS_END
    ? today >= CHRISTMAS_START && today <= CHRISTMAS_END
    : today >= CHRISTMAS_START || today <= CHRISTMAS_END;
}
