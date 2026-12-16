// Picks one of the hours an owner has opened. value: { date, time }
import { formatTime, formatVisitDate } from "../lib/format.js";

const chip = (active) =>
  `border px-3.5 py-2 transition-colors ${active ? "border-teal bg-teal text-ivory" : "border-clay hover:border-teal"}`;

export default function SlotChooser({ slots, value, onChange }) {
  const day = slots.find((slot) => slot.date === value.date);
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 font-semibold text-teal">Date</legend>
        <div className="flex max-h-64 flex-wrap gap-2 overflow-y-auto">
          {slots.map(({ date }) => (
            <button
              key={date}
              type="button"
              aria-pressed={date === value.date}
              onClick={() => onChange({ date, time: "" })}
              className={chip(date === value.date)}
            >
              {formatVisitDate(date)}
            </button>
          ))}
        </div>
      </fieldset>
      {day && (
        <fieldset>
          <legend className="mb-2 font-semibold text-teal">Time</legend>
          <div className="flex flex-wrap gap-2">
            {day.times.map((time) => (
              <button
                key={time}
                type="button"
                aria-pressed={time === value.time}
                onClick={() => onChange({ ...value, time })}
                className={chip(time === value.time)}
              >
                {formatTime(time)}
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
