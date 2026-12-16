import { Link } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

const VARIANTS = {
  solid: "bg-teal text-ivory border-teal hover:bg-teal-deep hover:border-teal-deep",
  outline: "border-teal text-teal hover:bg-teal hover:text-ivory",
  light: "border-ivory text-ivory hover:bg-ivory hover:text-teal", // on dark backgrounds
  danger: "border-rust text-rust hover:bg-rust hover:text-ivory",
};

export default function Button({ variant = "solid", small, busy, to, className = "", children, ...props }) {
  const classes = `caps inline-flex items-center justify-center gap-2 border transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50 ${
    small ? "min-h-9 px-3.5" : "min-h-12 px-7"
  } ${VARIANTS[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...props} disabled={busy || props.disabled}>
      {busy && <LoaderCircle size={16} className="animate-spin" />}
      {children}
    </button>
  );
}
