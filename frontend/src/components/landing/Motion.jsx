// Small animated pieces shared by the sections of the landing page
import { motion } from "framer-motion";
import { treeLine } from "../../lib/treeLine.js";

const EASE = [0.2, 0.7, 0.2, 1];
const ONCE = { once: true, margin: "0px 0px -12% 0px" };

export function Reveal({ delay = 0, className, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={ONCE}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Heading in capitals, followed by a thin line that draws itself
export function SectionTitle({ children, dark }) {
  return (
    <Reveal className="flex items-center gap-6">
      <h2 className={`text-3xl leading-tight tracking-[0.06em] uppercase sm:text-[2.75rem] ${dark ? "!text-ivory" : ""}`}>{children}</h2>
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={ONCE}
        transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
        className={`hidden h-px w-20 origin-left sm:block ${dark ? "bg-seafoam/60" : "bg-teal/40"}`}
      />
    </Reveal>
  );
}

// Ridge with pine trees that leads into the next section. The text colour sets its colour.
export function Ridge({ className = "" }) {
  return (
    <svg viewBox="0 0 1600 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={`block h-20 w-full sm:h-28 ${className}`}>
      <path fill="currentColor" d={`M0 84c260-30 480 8 800-6s560-26 800 4v40H0z${treeLine(38, 98, 60, 1600)}`} />
    </svg>
  );
}
