import { useId } from "react";

const CONTROL =
  "w-full border bg-paper px-3.5 text-ink transition-colors placeholder:text-muted/70 focus:border-teal focus:outline-1 focus:outline-offset-0 focus:outline-teal disabled:bg-sand disabled:text-muted";

// Labelled input, select (pass options) or textarea (pass rows)
export default function Field({ label, error, hint, options, rows, className = "", children, ...props }) {
  const id = useId();
  const classes = `${CONTROL} ${rows ? "py-2.5" : "h-12"} ${error ? "border-rust" : "border-clay"}`;
  const shared = {
    id,
    className: classes,
    "aria-invalid": Boolean(error),
    "aria-describedby": error || hint ? `${id}-note` : undefined,
    ...props,
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold text-teal">
        {label}
      </label>
      <div className="relative">
        {options ? (
          <select {...shared}>
            {options.map((option) => {
              const { value, label: text } = typeof option === "string" ? { value: option, label: option } : option;
              return (
                <option key={value} value={value}>
                  {text}
                </option>
              );
            })}
          </select>
        ) : rows ? (
          <textarea rows={rows} {...shared} />
        ) : (
          <input {...shared} />
        )}
        {children}
      </div>
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "text-rust" : "text-muted"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
