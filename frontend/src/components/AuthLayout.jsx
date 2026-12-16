import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import Brand from "./Brand.jsx";
import HillsideScene from "./HillsideScene.jsx";

export default function AuthLayout({ title, intro, sceneTitle, sceneText, children }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative flex h-56 flex-col justify-end overflow-hidden bg-pine p-6 lg:sticky lg:top-0 lg:h-dvh lg:justify-between lg:p-12">
        <HillsideScene />
        <Link to="/" className="on-dark relative self-start">
          <Brand />
        </Link>
        <AnimatePresence mode="wait">
          <motion.div
            key={sceneTitle}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="relative hidden max-w-lg text-ivory lg:block"
          >
            <p className="font-display text-4xl leading-tight tracking-[0.06em] uppercase xl:text-5xl">{sceneTitle}</p>
            <p className="mt-4 text-lg">{sceneText}</p>
          </motion.div>
        </AnimatePresence>
      </aside>

      <main className="flex items-center justify-center px-6 py-10 sm:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <h1 className="text-3xl tracking-[0.06em] uppercase sm:text-4xl">{title}</h1>
          <p className="mt-2 mb-8 text-muted">{intro}</p>
          {children}
        </motion.div>
      </main>
    </div>
  );
}
