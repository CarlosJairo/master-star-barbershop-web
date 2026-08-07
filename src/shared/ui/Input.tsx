import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ label, error, className = "", id, ...rest }: InputProps) {
  const inputId = id ?? rest.name ?? label;
  const classes = ["field__input", error ? "field__input--error" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>
      <input id={inputId} className={classes} {...rest} />
      {error ? <p className="field__error">{error}</p> : null}
    </div>
  );
}
