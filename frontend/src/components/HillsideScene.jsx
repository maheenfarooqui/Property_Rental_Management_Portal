import { motion } from "framer-motion";
import { treeLine } from "../lib/treeLine.js";

const LIT_WINDOWS = [1, 2, 4, 7, 9, 10, 12, 15, 17, 18, 20, 23];
const WINDOWS = Array.from({ length: 24 }, (_, i) => ({
  x: 352 + (i % 4) * 46,
  y: 432 + Math.floor(i / 4) * 44,
  lit: LIT_WINDOWS.includes(i),
}));

const layer = (delay) => ({
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, delay, ease: [0.2, 0.7, 0.2, 1] },
});

export default function HillsideScene() {
  return (
    <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#073b41" />
          <stop offset="0.45" stopColor="#2f7a80" />
          <stop offset="0.75" stopColor="#d9c8b4" />
        </linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#052f34" stopOpacity="0" />
          <stop offset="1" stopColor="#052f34" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0h800v900H0z" />
      <motion.path {...layer(0)} fill="#8fb9b6" d="M0 470 110 390l70 45 120-115 90 85 70-50 130 110 90-65 120 75v400H0z" />
      <motion.path {...layer(0.12)} fill="#4c8c90" d="M0 540c90-60 160-40 240-85s150 20 240 10 190-70 320 20v420H0z" />
      <motion.path {...layer(0.2)} fill="#1c646b" d={`M0 610c150-50 260-30 400-20s270-40 400 10v310H0z${treeLine(34, 612, 70)}`} />

      <motion.g {...layer(0.35)}>
        <path fill="#0b3f45" d="M330 420 432 366l110 54v300H330z" />
        <path fill="#103236" d="m542 420 78 34v266h-78z" />
        <path fill="#d9c8b4" d="m318 424 114-62 124 60 76 33-3 7-87-36-110-55-110 60z" />
        {WINDOWS.map(({ x, y, lit }, i) => (
          <motion.rect
            key={i}
            x={x}
            y={y}
            width="28"
            height="26"
            initial={{ fill: "#1c565c" }}
            animate={{ fill: lit ? "#f3cf8a" : "#1c565c" }}
            transition={{ delay: 1.1 + i * 0.05, duration: 0.5 }}
          />
        ))}
        <path stroke="#d9c8b4" strokeOpacity="0.45" d="M330 464h212M330 508h212M330 552h212M330 596h212M330 640h212" />
      </motion.g>

      <motion.path {...layer(0.45)} fill="#073b41" d={`M0 720c170-40 300 10 430-5s250-30 370 5v180H0z${treeLine(26, 728, 120)}`} />
      <path fill="url(#shade)" d="M0 560h800v340H0z" />
    </svg>
  );
}
