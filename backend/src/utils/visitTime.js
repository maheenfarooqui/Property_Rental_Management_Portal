import AppError from "./AppError.js";

// Visits take place in Pakistan, so "in the past" is decided in Pakistan time
// and not in the time zone of the server, which is usually UTC.
const UTC_OFFSET = "+05:00";
const MAX_VISIT_DAYS = 90;

export const toVisitAt = (date, time) => new Date(`${date}T${time}:00${UTC_OFFSET}`);

// Takes "YYYY-MM-DD" and "HH:MM", returns the calendar date and the exact moment of the visit
export const parseVisitSlot = (date, time) => {
  const isText = typeof date === "string" && typeof time === "string";
  if (!isText || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new AppError(400, "Date must be YYYY-MM-DD and time must be HH:MM");
  }

  // One-hour slots that start on the hour, so two visits can never overlap
  if (!time.endsWith(":00")) {
    throw new AppError(400, "Visits are in one-hour slots, please choose a full hour such as 14:00");
  }

  const storedDate = new Date(`${date}T00:00:00Z`);
  // The second check catches dates that do not exist, such as 2026-02-31
  if (Number.isNaN(storedDate.getTime()) || storedDate.toISOString().slice(0, 10) !== date) {
    throw new AppError(400, "This date does not exist");
  }

  const visitAt = toVisitAt(date, time);
  if (visitAt <= new Date()) {
    throw new AppError(400, "Visit date and time must be in the future");
  }
  return { date: storedDate, visitAt };
};

// Checks the slots an owner opens: [{ date: "2026-12-20", times: ["14:00", "15:00"] }]
// Returns them sorted, with repeated dates and times merged.
export const parseVisitSchedule = (schedule) => {
  if (!Array.isArray(schedule)) throw new AppError(400, "Visit slots must be a list");

  const timesByDate = new Map();
  for (const day of schedule) {
    if (!Array.isArray(day?.times) || day.times.length === 0) {
      throw new AppError(400, "Please choose at least one time for every visit date");
    }
    for (const time of day.times) {
      parseVisitSlot(day.date, time);
      if (!timesByDate.has(day.date)) timesByDate.set(day.date, new Set());
      timesByDate.get(day.date).add(time);
    }
  }
  if (timesByDate.size > MAX_VISIT_DAYS) {
    throw new AppError(400, `You can open at most ${MAX_VISIT_DAYS} visit dates`);
  }

  return [...timesByDate]
    .map(([date, times]) => ({ date, times: [...times].sort() }))
    .sort((a, b) => a.date.localeCompare(b.date));
};

// Keeps the times for which keep(visitAt) is true and drops dates left without any time
export const filterSchedule = (schedule, keep) =>
  schedule
    .map(({ date, times }) => ({ date, times: times.filter((time) => keep(toVisitAt(date, time))) }))
    .filter(({ times }) => times.length > 0);
