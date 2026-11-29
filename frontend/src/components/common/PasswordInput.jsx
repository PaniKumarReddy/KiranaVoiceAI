import { useState } from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";

import FormInput from "./FormInput";

export default function PasswordInput({
  disabled = false,
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <FormInput
      {...props}
      type={visible ? "text" : "password"}
      icon={LockKeyhole}
      disabled={disabled}
      rightElement={
        <button
          type="button"
          className="kv-password-toggle"
          disabled={disabled}
          onClick={() =>
            setVisible((previous) => !previous)
          }
          aria-label={
            visible
              ? "Hide password"
              : "Show password"
          }
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff size={19} />
          ) : (
            <Eye size={19} />
          )}
        </button>
      }
    />
  );
}