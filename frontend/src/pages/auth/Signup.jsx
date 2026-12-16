import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import AuthLayout from "../../components/AuthLayout.jsx";
import PasswordField from "../../components/PasswordField.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { getErrorMessage } from "../../api/client.js";

const ROLES = {
  tenant: {
    label: "Tenant",
    title: "Find a home to rent",
    text: "Search approved listings, ask questions, and book a visit in an hour the owner has opened.",
  },
  owner: {
    label: "Owner",
    title: "Rent out your property",
    text: "List it with photos, choose the days and hours for visits, and assign an agent to help.",
  },
  agent: {
    label: "Agent",
    title: "Manage listings for owners",
    text: "Answer inquiries and confirm or reschedule visits for the properties assigned to you.",
  },
};

const validate = ({ name, email, password, confirmPassword }) => {
  const errors = {};
  if (!name.trim()) errors.name = "Enter your name";
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "Enter a valid email, such as name@example.com";
  if (password.length < 6) errors.password = "Use at least 6 characters";
  if (confirmPassword !== password) errors.confirmPassword = "The passwords do not match";
  return errors;
};

export default function Signup() {
  const { register } = useAuth();
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const askedRole = searchParams.get("role"); // set by the links on the landing page
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "", role: Object.hasOwn(ROLES, askedRole) ? askedRole : "tenant" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const update = ({ target }) => {
    setForm({ ...form, [target.name]: target.value });
    setErrors({ ...errors, [target.name]: "", form: "" });
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      const { confirmPassword, ...body } = form;
      await register(body);
    } catch (err) {
      setErrors({ form: getErrorMessage(err) });
      setBusy(false);
    }
  };

  const field = (name) => ({ name, value: form[name], onChange: update, error: errors[name] });
  const role = ROLES[form.role];

  return (
    <AuthLayout title="Create account" intro="Choose how you will use the portal." sceneTitle={role.title} sceneText={role.text}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <fieldset>
          <legend className="sr-only">Account type</legend>
          <div className="grid grid-cols-3 border border-teal">
            {Object.entries(ROLES).map(([value, { label }]) => (
              <label
                key={value}
                className="relative cursor-pointer py-3 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
              >
                <input type="radio" name="role" value={value} checked={form.role === value} onChange={update} className="sr-only" />
                {form.role === value && <motion.span layoutId="role" className="absolute inset-0 bg-teal" transition={{ duration: 0.25 }} />}
                <span className={`relative font-semibold transition-colors ${form.role === value ? "text-ivory" : "text-teal"}`}>{label}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted lg:hidden">{role.text}</p>
        </fieldset>

        <Field label="Full name" autoComplete="name" {...field("name")} />
        <Field label="Email" type="email" autoComplete="email" {...field("email")} />
        <Field label="Phone (optional)" type="tel" autoComplete="tel" hint="So people can reach you about visits" {...field("phone")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <PasswordField label="Password" autoComplete="new-password" {...field("password")} />
          <PasswordField label="Repeat password" autoComplete="new-password" {...field("confirmPassword")} />
        </div>

        {errors.form && (
          <p role="alert" className="bg-[#efd0c4]/40 px-4 py-3 text-rust">
            {errors.form}
          </p>
        )}
        <Button type="submit" busy={busy} className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-8 border-t border-line pt-6">
        Already have an account?{" "}
        <Link to="/login" state={state} className="font-semibold text-teal underline underline-offset-4">
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}
