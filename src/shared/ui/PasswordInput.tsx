import { useState } from "react";
import { Input } from "./Input";
import { MESSAGES } from "@/shared/constants/messages";
import { IconEye, IconEyeOff } from "./icons";

type PasswordInputProps = React.ComponentProps<typeof Input>;

export function PasswordInput({ label, error, ...rest }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...rest}
      label={label}
      error={error}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          className="field__trailing"
          onClick={() => setVisible((current) => !current)}
          aria-label={
            visible ? MESSAGES.VALIDATION.HIDE_PASSWORD : MESSAGES.VALIDATION.SHOW_PASSWORD
          }
          aria-pressed={visible}
        >
          {visible ? <IconEyeOff size={18} /> : <IconEye size={18} />}
        </button>
      }
    />
  );
}
