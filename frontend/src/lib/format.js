export const formatRent = (rent) => `Rs ${Number(rent).toLocaleString("en-PK")}`;

export const capitalize = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

const DAY = { weekday: "short", day: "numeric", month: "short", year: "numeric" };

// For visit dates, which are calendar days stored as midnight UTC
export const formatVisitDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", { ...DAY, timeZone: "UTC" });

// For moments such as createdAt
export const formatMoment = (date) =>
  new Date(date).toLocaleDateString("en-GB", { ...DAY, weekday: undefined, timeZone: "Asia/Karachi" });

// "14:00" -> "2:00 PM"
export const formatTime = (time) => {
  const hour = Number(time.slice(0, 2));
  return `${hour % 12 || 12}:00 ${hour < 12 ? "AM" : "PM"}`;
};

// Current date and hour in Pakistan, whatever the time zone of this computer
export const pakistanNow = () => {
  const iso = new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString();
  return { date: iso.slice(0, 10), hour: Number(iso.slice(11, 13)) };
};

export const addDays = (date, days) => {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
};

// The time that counts: the new slot after a reschedule, otherwise the requested one
export const visitSlot = (visit) =>
  visit.rescheduledDate
    ? { date: visit.rescheduledDate, time: visit.rescheduledTime }
    : { date: visit.preferredDate, time: visit.preferredTime };

// Smaller version of an ImageKit photo, so lists load quickly
export const imageUrl = (url, width) => `${url}${url.includes("?") ? "&" : "?"}tr=w-${width}`;
