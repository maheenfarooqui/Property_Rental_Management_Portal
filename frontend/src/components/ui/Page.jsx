import { motion } from "framer-motion";

export default function Page({ title, intro, actions, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-3xl tracking-[0.06em] uppercase sm:text-4xl">{title}</h1>
          {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
        </div>
        {actions}
      </header>
      {children}
    </motion.div>
  );
}

// Row of filters. An empty value means "all".
export function FilterTabs({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex gap-6 overflow-x-auto border-b border-line">
      {["", ...options].map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`relative py-3 whitespace-nowrap transition-colors ${value === option ? "font-semibold text-teal" : "text-muted hover:text-teal"}`}
        >
          {option || "All"}
          {value === option && <motion.span layoutId={`tab-${label}`} className="absolute inset-x-0 bottom-0 h-0.5 bg-teal" />}
        </button>
      ))}
    </div>
  );
}
