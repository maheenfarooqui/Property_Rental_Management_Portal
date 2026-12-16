import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import HeroScene from "./HeroScene.jsx";
import { Ridge } from "./Motion.jsx";
import Button from "../ui/Button.jsx";
import Field from "../ui/Field.jsx";
import { PROPERTY_TYPES } from "../../lib/constants.js";

const HEADLINE = ["Find the home.", "Choose the hour."];

function SearchForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ location: "", type: "" });
  const update = ({ target }) => setForm({ ...form, [target.name]: target.value });

  const search = (event) => {
    event.preventDefault();
    const filled = Object.entries(form).filter(([, value]) => value.trim());
    navigate(`/properties?${new URLSearchParams(filled)}`);
  };

  return (
    <form onSubmit={search} role="search" className="grid items-end gap-4 bg-ivory p-5 text-ink sm:grid-cols-[1.5fr_1fr_auto]">
      <Field label="Location" name="location" placeholder="City or area" value={form.location} onChange={update} />
      <Field label="Type" name="type" options={[{ value: "", label: "Any type" }, ...PROPERTY_TYPES]} value={form.type} onChange={update} />
      <Button type="submit">Search</Button>
    </form>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : -90]);
  const textOpacity = useTransform(scrollYProgress, [0.35, 0.85], [1, 0]);

  return (
    <section ref={ref} className="on-dark relative flex min-h-svh flex-col justify-end overflow-hidden bg-pine text-ivory">
      <HeroScene progress={scrollYProgress} still={still} />
      {/* Keeps the text readable on top of the drawing */}
      <div className="absolute inset-0 bg-linear-to-r from-pine/80 to-transparent to-65% portrait:bg-linear-to-t portrait:from-pine portrait:via-pine/80 portrait:via-50% portrait:to-75%" />
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative mx-auto w-full max-w-7xl px-5 pt-64 pb-28 sm:px-10 sm:pb-36"
      >
        <h1 className="text-[2rem] leading-[1.12] tracking-[0.05em] !text-ivory uppercase sm:text-5xl lg:text-6xl">
          {HEADLINE.map((line, index) => (
            <span key={line} className="block overflow-hidden">
              <motion.span
                className="block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, delay: 0.5 + index * 0.14, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.95 }}>
          <p className="mt-4 mb-7 max-w-xl text-lg">
            Every rental is approved before it is listed. Pick an hour the owner has opened, then go and see it.
          </p>
          <div className="max-w-3xl">
            <SearchForm />
          </div>
        </motion.div>
      </motion.div>
      <Ridge className="absolute inset-x-0 -bottom-px text-ivory" />
    </section>
  );
}
