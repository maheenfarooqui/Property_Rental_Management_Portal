// Opens a sample account without a password, for visitors who want to look around
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, UserRoundCheck } from "lucide-react";
import Button from "./ui/Button.jsx";
import useAction from "../hooks/useAction.js";
import { useAuth } from "../context/AuthContext.jsx";

const DEMOS = [
  { role: "owner", label: "Provider demo", icon: Building2 },
  { role: "agent", label: "Agent demo", icon: UserRoundCheck },
];

export function DemoButtons({ variant = "outline", className = "" }) {
  const { demoLogin } = useAuth();
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const [chosen, setChosen] = useState("");

  const open = async (role) => {
    setChosen(role);
    if (await run(() => demoLogin(role))) navigate("/dashboard");
  };

  return (
    <div className={`grid gap-3 sm:grid-cols-2 ${className}`}>
      {DEMOS.map(({ role, label, icon: Icon }) => (
        <Button key={role} variant={variant} className="w-full" busy={busy && chosen === role} disabled={busy} onClick={() => open(role)}>
          {!(busy && chosen === role) && <Icon size={18} />}
          {label}
        </Button>
      ))}
    </div>
  );
}

export default function DemoAccounts() {
  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="text-xl">Try a demo account</h2>
      <p className="mt-1 mb-4 text-muted">Look around as a property provider or an agent. No password needed.</p>
      <DemoButtons />
    </section>
  );
}
