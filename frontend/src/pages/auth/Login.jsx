import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout.jsx";
import DemoAccounts from "../../components/DemoAccounts.jsx";
import PasswordField from "../../components/PasswordField.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { getErrorMessage } from "../../api/client.js";

export default function Login() {
  const { login } = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(form); // GuestOnly then moves on to the dashboard
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Login"
      intro="Use the email and password of your account."
      sceneTitle="Visits at a time that suits both"
      sceneText="Owners open the hours they are free. Tenants choose one of them."
    >
      <form onSubmit={submit} className="space-y-5">
        <Field label="Email" name="email" type="email" autoComplete="email" required value={form.email} onChange={update} />
        <PasswordField label="Password" name="password" autoComplete="current-password" required value={form.password} onChange={update} />
        {error && (
          <p role="alert" className="bg-[#efd0c4]/40 px-4 py-3 text-rust">
            {error}
          </p>
        )}
        <Button type="submit" busy={busy} className="w-full">
          Login
        </Button>
      </form>
      <DemoAccounts />
      <p className="mt-8 border-t border-line pt-6">
        New here?{" "}
        <Link to="/signup" state={state} className="font-semibold text-teal underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
