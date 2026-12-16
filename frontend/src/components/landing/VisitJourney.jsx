// How a visit is arranged. On large screens the section stays in place while scrolling moves the day
// from morning to evening. On smaller screens, or with reduced motion, the steps are a plain list.
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { Reveal, SectionTitle } from "./Motion.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";

const STEPS = [
  {
    time: "10:00 AM",
    title: "Choose an open hour",
    text: "Owners open the days and hours they are free. Pick one that suits you and add a message if you have a question.",
  },
  {
    time: "2:00 PM",
    title: "Get a reply",
    text: "The owner or agent confirms the hour or offers another one, and answers your message in the same place.",
  },
  {
    time: "5:00 PM",
    title: "Go and see it",
    text: "A confirmed hour is yours. Nobody else can book the same property at that time.",
  },
];
const HOURS = ["11:00 AM", "4:00 PM", "5:00 PM"];

const appear = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 8 },
  transition: { duration: 0.45 },
};

// An example request that fills in step by step
function ExampleRequest({ step }) {
  return (
    <div aria-hidden="true" className="min-h-[23rem] bg-paper p-6 text-ink shadow-[0_24px_60px_-30px_rgba(5,47,52,0.55)] sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <p className="font-display text-2xl text-teal">Your visit</p>
        <motion.span key={step === 2 ? "confirmed" : "pending"} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <StatusBadge status={step === 2 ? "Confirmed" : "Pending"} />
        </motion.span>
      </div>
      <p className="mt-5 mb-2 font-semibold text-teal">Saturday</p>
      <div className="flex flex-wrap gap-2">
        {HOURS.map((hour, index) => (
          <span key={hour} className={`border px-3.5 py-2 ${index === 2 ? "border-teal bg-teal text-ivory" : "border-clay"}`}>
            {hour}
          </span>
        ))}
      </div>
      <p className="mt-6">Is there parking for two cars?</p>
      <AnimatePresence initial={false}>
        {step >= 1 && (
          <motion.div key="reply" {...appear} className="mt-4 bg-sand px-4 py-3">
            <p className="text-sm text-muted">Answer from the agent</p>
            <p className="mt-1">Yes, both inside the gate. See you at five.</p>
          </motion.div>
        )}
        {step >= 2 && (
          <motion.p key="held" {...appear} className="mt-5 font-semibold text-teal">
            Saturday, 5:00 PM is held for you.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function PinnedJourney() {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const position = useTransform(scrollYProgress, [0, 0.9], ["0%", "100%"]);
  useMotionValueEvent(scrollYProgress, "change", (value) => setStep(value < 0.33 ? 0 : value < 0.66 ? 1 : 2));
  const evening = step === 2;

  return (
    <div ref={ref} className="relative hidden h-[320vh] pinned:block">
      <div
        className={`sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16 transition-colors duration-700 ${
          evening ? "bg-pine text-ivory" : step === 1 ? "bg-sand" : "bg-ivory"
        }`}
      >
        <div className="mx-auto w-full max-w-7xl px-10">
          <SectionTitle dark={evening}>How a visit works</SectionTitle>
          <div className="mt-8 grid grid-cols-[1fr_26rem] items-center gap-20">
            <div className="relative h-56">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className={`font-display text-6xl ${evening ? "text-[#f3cf8a]" : "text-teal"}`}>{STEPS[step].time}</p>
                  <h3 className={`mt-5 text-3xl ${evening ? "!text-ivory" : ""}`}>{STEPS[step].title}</h3>
                  <p className="mt-3 max-w-lg text-lg">{STEPS[step].text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <ExampleRequest step={step} />
          </div>

          <div className={`relative mt-9 h-px ${evening ? "bg-ivory/30" : "bg-teal/30"}`}>
            <motion.span className={`absolute inset-y-0 left-0 ${evening ? "bg-seafoam" : "bg-teal"}`} style={{ width: position }} />
            <motion.span
              className={`absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${evening ? "bg-[#f3cf8a]" : "bg-teal"}`}
              style={{ left: position }}
            />
          </div>
          <ol className="mt-4 flex justify-between">
            {STEPS.map(({ title }, index) => (
              <li key={title} className={`transition-opacity ${index === step ? "font-semibold" : "opacity-75"}`}>
                {title}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function ListedJourney() {
  return (
    <div className="bg-sand px-5 py-20 sm:px-10 pinned:hidden">
      <div className="mx-auto max-w-2xl">
        <SectionTitle>How a visit works</SectionTitle>
        <ol className="mt-10 space-y-10">
          {STEPS.map(({ time, title, text }) => (
            <li key={title}>
              <Reveal>
                <p className="font-display text-4xl text-teal">{time}</p>
                <h3 className="mt-2 text-2xl">{title}</h3>
                <p className="mt-2 text-lg">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-12">
          <ExampleRequest step={2} />
        </Reveal>
      </div>
    </div>
  );
}

export default function VisitJourney() {
  return (
    <section id="visits">
      <PinnedJourney />
      <ListedJourney />
    </section>
  );
}
