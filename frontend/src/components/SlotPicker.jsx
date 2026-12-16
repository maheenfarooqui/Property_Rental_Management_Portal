// Used by owners to open days and hours for visits. value: [{ date, times }]
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./ui/Button.jsx";
import { addDays, formatTime, formatVisitDate, pakistanNow } from "../lib/format.js";

const HOURS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const isPast = (date, time, now) => date < now.date || (date === now.date && Number(time.slice(0, 2)) <= now.hour);

const monthDays = (month) => {
  const first = `${month}-01`;
  const blanks = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // weeks start on Monday
  const days = [];
  for (let date = first; date.startsWith(month); date = addDays(date, 1)) days.push(date);
  return { blanks, days };
};

const shiftMonth = (month, step) => addDays(`${month}-15`, step * 30).slice(0, 7);

export default function SlotPicker({ value, onChange }) {
  const now = pakistanNow();
  const [month, setMonth] = useState((value[0]?.date || now.date).slice(0, 7));
  const [selected, setSelected] = useState(value[0]?.date || "");

  const timesOn = (date) => value.find((day) => day.date === date)?.times || [];
  const { blanks, days } = monthDays(month);

  const save = (changes) => {
    const all = new Map(value.map((day) => [day.date, day.times]));
    for (const { date, times } of changes) all.set(date, times);
    onChange(
      [...all]
        .filter(([, times]) => times.length > 0)
        .map(([date, times]) => ({ date, times: [...times].sort() }))
        .sort((a, b) => a.date.localeCompare(b.date))
    );
  };

  const toggle = (time) => {
    const times = timesOn(selected);
    save([{ date: selected, times: times.includes(time) ? times.filter((t) => t !== time) : [...times, time] }]);
  };

  const copyToNextDays = () =>
    save([1, 2, 3, 4, 5, 6].map((step) => ({ date: addDays(selected, step), times: timesOn(selected) })));

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            aria-label="Previous month"
            disabled={month <= now.date.slice(0, 7)}
            onClick={() => setMonth(shiftMonth(month, -1))}
            className="p-2 text-teal disabled:opacity-25"
          >
            <ChevronLeft size={20} />
          </button>
          <p className="font-display text-lg text-teal" aria-live="polite">
            {new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}
          </p>
          <button type="button" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))} className="p-2 text-teal">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((day) => (
            <span key={day} className="pb-1 text-sm text-muted">
              {day}
            </span>
          ))}
          {Array.from({ length: blanks }, (_, i) => (
            <span key={i} />
          ))}
          {days.map((date) => {
            const count = timesOn(date).length;
            return (
              <button
                key={date}
                type="button"
                disabled={date < now.date}
                aria-pressed={date === selected}
                aria-label={`${formatVisitDate(date)}${count ? `, ${count} hours open` : ""}`}
                onClick={() => setSelected(date)}
                className={`aspect-square transition-colors disabled:text-muted/35 disabled:line-through ${
                  date === selected ? "bg-teal text-ivory" : count ? "bg-seafoam/50 font-semibold text-pine" : "enabled:hover:bg-sand"
                }`}
              >
                {Number(date.slice(8))}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        {selected ? (
          <>
            <p className="mb-3 font-display text-lg text-teal">{formatVisitDate(selected)}</p>
            <div className="grid grid-cols-4 gap-1.5">
              {HOURS.map((time) => {
                const open = timesOn(selected).includes(time);
                return (
                  <button
                    key={time}
                    type="button"
                    disabled={isPast(selected, time, now)}
                    aria-pressed={open}
                    onClick={() => toggle(time)}
                    className={`border py-2 text-sm transition-colors disabled:border-transparent disabled:text-muted/40 disabled:line-through ${
                      open ? "border-teal bg-teal text-ivory" : "border-line enabled:hover:border-teal"
                    }`}
                  >
                    {formatTime(time).replace(":00", "")}
                  </button>
                );
              })}
            </div>
            {timesOn(selected).length > 0 && (
              <Button small variant="outline" className="mt-4" onClick={copyToNextDays}>
                Copy to next 6 days
              </Button>
            )}
          </>
        ) : (
          <p className="text-muted">Choose a day, then the hours when visitors may come. Each visit takes one hour.</p>
        )}
      </div>
    </div>
  );
}
