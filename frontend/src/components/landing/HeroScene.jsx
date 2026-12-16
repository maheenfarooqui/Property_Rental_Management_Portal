// The hillside at dusk behind the first screen. Its layers move at different speeds while scrolling.
import { motion, useTransform } from "framer-motion";
import { treeLine } from "../../lib/treeLine.js";

const rise = (delay) => ({
  initial: { opacity: 0, y: 70 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.4, delay, ease: [0.2, 0.7, 0.2, 1] },
});

const STARS = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 379) % 1600,
  y: 20 + ((i * 137) % 250),
  r: 0.8 + ((i * 7) % 5) / 4,
}));

const windows = (x, y, columns, rows, gapX, gapY) =>
  Array.from({ length: columns * rows }, (_, i) => ({
    x: x + (i % columns) * gapX,
    y: y + Math.floor(i / columns) * gapY,
    lit: (i * 7 + columns) % 5 < 3,
  }));

const MAIN_WINDOWS = windows(1094, 372, 4, 6, 42, 46);
const WING_WINDOWS = windows(1282, 424, 2, 5, 40, 46);

function Window({ x, y, lit, delay }) {
  return (
    <motion.rect
      x={x}
      y={y}
      width="26"
      height="28"
      initial={{ fill: "#1c565c" }}
      animate={{ fill: lit ? "#f3cf8a" : "#1c565c" }}
      transition={{ delay, duration: 0.6 }}
    />
  );
}

function Layer({ y, delay, children }) {
  return (
    <motion.g style={{ y }}>
      <motion.g {...rise(delay)}>{children}</motion.g>
    </motion.g>
  );
}

// progress: 0 at the top of the page, 1 when the first screen has scrolled away. still: no parallax.
export default function HeroScene({ progress, still }) {
  const amount = still ? 0 : 1;
  const far = useTransform(progress, [0, 1], [0, 210 * amount]);
  const hills = useTransform(progress, [0, 1], [0, 140 * amount]);
  const near = useTransform(progress, [0, 1], [0, 80 * amount]);
  const front = useTransform(progress, [0, 1], [0, -30 * amount]);
  const night = useTransform(progress, [0, 0.8], [0, 0.6]);

  return (
    // On tall screens the drawing is centred on the house and moved up, to leave room for the text
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className="absolute inset-y-0 left-0 h-full w-full max-w-none portrait:left-1/2 portrait:-top-[22svh] portrait:bottom-auto portrait:-ml-[136svh] portrait:h-svh portrait:w-[178svh]"
    >
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#063239" />
          <stop offset="0.4" stopColor="#2f7a80" />
          <stop offset="0.66" stopColor="#d9c8b4" />
        </linearGradient>
        <linearGradient id="hero-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#052f34" stopOpacity="0" />
          <stop offset="0.75" stopColor="#052f34" stopOpacity="0.92" />
          <stop offset="1" stopColor="#052f34" />
        </linearGradient>
        <radialGradient id="hero-glow">
          <stop offset="0" stopColor="#f3cf8a" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f3cf8a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path fill="url(#hero-sky)" d="M0 0h1600v900H0z" />
      <g fill="#fcf7eb">
        {STARS.map(({ x, y, r }, i) => (
          <motion.circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.15, 0.75, 0.15] }}
            transition={{ duration: 3 + (i % 5), delay: (i % 9) * 0.4, repeat: Infinity }}
          />
        ))}
      </g>

      <Layer y={far} delay={0}>
        <path
          fill="#6fa5a5"
          d="M0 430 150 330l90 60 170-150 120 110 110-70 170 130 150-120 130 90 160-140 130 120 110-60 110 80v620H0z"
        />
      </Layer>
      <Layer y={hills} delay={0.12}>
        <path fill="#4c8c90" d="M0 500c180-70 330-50 520-100s300 30 480 10 380-90 600 10v580H0z" />
      </Layer>
      <motion.ellipse
        cx="700"
        cy="520"
        rx="620"
        ry="34"
        fill="#fcf7eb"
        opacity="0.13"
        animate={{ x: [-120, 160, -120] }}
        transition={{ duration: 46, repeat: Infinity, ease: "easeInOut" }}
      />

      <Layer y={near} delay={0.24}>
        <path fill="#1c646b" d={`M0 580c300-60 520-30 800-20s520-50 800 10v430H0z${treeLine(64, 582, 80, 1600)}`} />
        <circle cx="1200" cy="520" r="330" fill="url(#hero-glow)" />
        <path fill="#0b3f45" d="M1074 362 1166 306l100 56v400h-192z" />
        <path fill="#103236" d="m1266 388 92 40v330h-92z" />
        <path fill="#d9c8b4" d="m1060 366 106-64 112 62 92 42-4 8-92-38-108-60-102 60z" />
        <path stroke="#d9c8b4" strokeOpacity="0.4" d="M1074 408h192M1074 454h192M1074 500h192M1074 546h192M1074 592h192" />
        {MAIN_WINDOWS.map((item, i) => (
          <Window key={i} {...item} delay={1.3 + i * 0.06} />
        ))}
        {WING_WINDOWS.map((item, i) => (
          <Window key={i} {...item} delay={1.8 + i * 0.08} />
        ))}
      </Layer>

      <motion.path fill="#052f34" style={{ opacity: night }} d="M0 0h1600v900H0z" />
      <Layer y={front} delay={0.42}>
        <path fill="#073b41" d={`M0 690c340-50 600 10 860-5s500-40 740 5v260H0z${treeLine(44, 700, 130, 1600)}`} />
      </Layer>
      <path fill="url(#hero-shade)" d="M0 440h1600v460H0z" />
    </svg>
  );
}
