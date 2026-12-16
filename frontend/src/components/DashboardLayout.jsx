import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, CalendarCheck, LayoutDashboard, LogOut, Menu, MessageSquare, Search, Users, X } from "lucide-react";
import Avatar from "./Avatar.jsx";
import Brand from "./Brand.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { capitalize } from "../lib/format.js";

const OVERVIEW = { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true };
const INQUIRIES = { to: "/dashboard/inquiries", label: "Inquiries", icon: MessageSquare };
const VISITS = { to: "/dashboard/visits", label: "Visits", icon: CalendarCheck };
const listings = (label) => ({ to: "/dashboard/listings", label, icon: Building2 });

const NAVIGATION = {
  admin: [OVERVIEW, listings("Listings"), { to: "/dashboard/users", label: "Users", icon: Users }, INQUIRIES, VISITS],
  owner: [OVERVIEW, listings("My properties"), INQUIRIES, VISITS],
  agent: [OVERVIEW, listings("Assigned properties"), INQUIRIES, VISITS],
  tenant: [
    OVERVIEW,
    { to: "/dashboard/browse", label: "Find a property", icon: Search },
    { ...INQUIRIES, label: "My inquiries" },
    { ...VISITS, label: "My visits" },
  ],
};

function Sidebar() {
  const { user, logout } = useAuth();
  return (
    <div className="on-dark flex h-full flex-col bg-pine text-ivory">
      <Brand className="px-7 pt-9 pb-10" />
      <nav aria-label="Main" className="grow overflow-y-auto">
        {NAVIGATION[user.role].map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className="block">
            {({ isActive }) => (
              <span className={`flex items-center gap-4 px-7 py-3.5 transition-colors ${isActive ? "bg-ivory/15 font-semibold text-ivory" : "text-ivory/75 hover:text-ivory"}`}>
                <Icon size={19} strokeWidth={1.6} />
                {label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-ivory/15 p-4">
        <NavLink to="/dashboard/profile" className="flex items-center gap-3 p-3 hover:bg-ivory/8">
          <Avatar user={user} />
          <span className="min-w-0">
            <span className="block truncate font-semibold">{user.name}</span>
            <span className="block text-sm text-seafoam">{capitalize(user.role)}</span>
          </span>
        </NavLink>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 p-3 text-ivory/75 hover:text-ivory">
          <LogOut size={18} strokeWidth={1.6} /> Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="lg:pl-72">
      <aside className="fixed inset-y-0 left-0 hidden w-72 lg:block">
        <Sidebar />
      </aside>

      <header className="on-dark sticky top-0 z-20 flex items-center justify-between bg-pine px-5 py-4 text-ivory lg:hidden">
        <p className="font-display text-lg tracking-[0.12em] uppercase">Property Rental</p>
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className="p-1">
          <Menu size={24} />
        </button>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-30 bg-pine/60 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              className="relative h-full w-72 max-w-[85vw]"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
            >
              <Sidebar />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="absolute top-2 right-2 p-1 text-ivory">
                <X size={22} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:py-12">
        <Outlet />
      </main>
    </div>
  );
}
