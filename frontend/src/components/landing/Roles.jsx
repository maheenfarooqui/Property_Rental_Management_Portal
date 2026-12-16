// What each kind of account can do, with the demo accounts below
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, SectionTitle } from "./Motion.jsx";
import { DemoButtons } from "../DemoAccounts.jsx";
import PropertyImage from "../PropertyImage.jsx";
import Button from "../ui/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const ROLES = [
  {
    role: "owner",
    title: "Owners",
    text: "List a property with photos, open the days and hours that suit you, and hand the daily work to an agent if you like.",
    action: "List your property",
  },
  {
    role: "agent",
    title: "Agents",
    text: "See every property assigned to you in one place. Answer questions, then confirm or move visits with a reply.",
    action: "Join as an agent",
  },
  {
    role: "tenant",
    title: "Tenants",
    text: "Search approved listings, ask the owner a question and request a visit. Every answer stays with your request.",
    action: "Create a tenant account",
  },
];

// properties: listings whose photos are shown, may still be empty
export default function Roles({ properties }) {
  const { user } = useAuth();
  const [active, setActive] = useState(0);
  const photo = properties[active];

  return (
    <section id="accounts" className="on-dark bg-pine text-ivory">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-10 sm:py-28">
        <SectionTitle dark>One portal, three sides</SectionTitle>
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <ul className="border-t border-ivory/20">
            {ROLES.map(({ role, title, text, action }, index) => {
              const open = index === active;
              return (
                <li key={role} className="border-b border-ivory/20">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setActive(index)}
                      className={`w-full py-6 text-left text-3xl transition-colors ${open ? "text-ivory" : "text-seafoam hover:text-ivory"}`}
                    >
                      {title}
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-lg text-lg">{text}</p>
                        <div className="px-1 pt-5 pb-8">
                          {!user && (
                            <Button small variant="light" to={`/signup?role=${role}`}>
                              {action}
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          <Reveal className="relative aspect-[4/3] overflow-hidden bg-teal-deep lg:aspect-auto lg:min-h-[30rem]">
            <AnimatePresence initial={false}>
              {photo && (
                <motion.div
                  key={photo._id}
                  initial={{ clipPath: "inset(0% 0% 0% 100%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={{ opacity: 0.99 }}
                  transition={{ duration: 0.8, ease: [0.65, 0, 0.15, 1] }}
                  className="absolute inset-0"
                >
                  <PropertyImage property={photo} width={1200} className="h-full w-full" />
                </motion.div>
              )}
            </AnimatePresence>
          </Reveal>
        </div>

        {!user && (
          <Reveal className="mt-16 flex flex-wrap items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl !text-ivory">Look inside first</h3>
              <p className="mt-1 text-lg">Open a demo account with sample listings. No sign-up or password needed.</p>
            </div>
            <DemoButtons variant="light" className="w-full sm:w-[26rem]" />
          </Reveal>
        )}
      </div>
    </section>
  );
}
