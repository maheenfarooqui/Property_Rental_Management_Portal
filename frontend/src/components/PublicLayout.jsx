// Header and footer of the pages that anyone can open
import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useMotionValueEvent, useScroll } from "framer-motion";
import Button from "./ui/Button.jsx";
import { Ridge } from "./landing/Motion.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const LINKS = [
  { to: "/properties", label: "Properties" },
  { to: "/#visits", label: "How visits work" },
  { to: "/#accounts", label: "Owners and agents" },
];

function Header({ overScene }) {
  const { user } = useAuth();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  return (
    <header
      className={`on-dark top-0 z-20 w-full text-ivory transition-colors duration-300 ${
        overScene ? `fixed ${scrolled ? "bg-pine" : "bg-transparent"}` : "sticky bg-pine"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-10">
        <Link to="/" className="font-display text-base tracking-[0.1em] uppercase sm:text-xl">
          Property Rental
        </Link>
        <nav aria-label="Main" className="hidden gap-9 lg:flex">
          {LINKS.map(({ to, label }) => (
            <Link key={to} to={to} className="underline-offset-8 hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4 sm:gap-6">
          {user ? (
            <Button small variant="light" to="/dashboard">
              Dashboard
            </Button>
          ) : (
            <>
              <Link to="/login" className="font-semibold underline-offset-8 hover:underline">
                Login
              </Link>
              <Button small variant="light" to="/signup" className="whitespace-nowrap">
                Sign up
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { user } = useAuth();
  const account = user
    ? [{ to: "/dashboard", label: "Dashboard" }]
    : [
        { to: "/login", label: "Login" },
        { to: "/signup", label: "Create an account" },
      ];
  return (
    <footer>
      <Ridge className="-mb-px text-pine" />
      <div className="on-dark bg-pine text-ivory">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-10 pb-14 sm:grid-cols-[1.6fr_1fr_1fr] sm:px-10">
          <div>
            <p className="font-display text-2xl tracking-[0.1em] uppercase">Property Rental</p>
            <p className="mt-3 max-w-xs text-ivory/80">Approved rentals, with visits at hours the owner has opened.</p>
          </div>
          {[
            ["Explore", LINKS],
            ["Account", account],
          ].map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <p className="font-semibold text-seafoam">{title}</p>
              <ul className="mt-3 space-y-2">
                {links.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="underline-offset-4 hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  const { pathname, hash, key } = useLocation();
  const isLanding = pathname === "/";
  const shownPath = useRef("");

  // "key" changes with every click, so the same section link works twice
  const target = hash && `${hash} ${key}`;
  useEffect(() => {
    const samePage = shownPath.current === pathname;
    shownPath.current = pathname;
    const section = target && document.getElementById(target.slice(1).split(" ")[0]);
    if (section) section.scrollIntoView({ behavior: samePage ? "smooth" : "auto" });
    else window.scrollTo(0, 0);
  }, [pathname, target]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header overScene={isLanding} />
      <main className={isLanding ? "grow" : "mx-auto w-full max-w-7xl grow px-5 py-10 sm:px-10 lg:py-14"}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
