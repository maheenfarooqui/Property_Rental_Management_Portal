import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Field from "./ui/Field.jsx";

export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field type={visible ? "text" : "password"} {...props}>
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 px-3.5 text-teal"
      >
        <Icon size={19} />
      </button>
    </Field>
  );
}
