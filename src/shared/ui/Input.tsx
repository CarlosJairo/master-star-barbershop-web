import type { InputHTMLAttributes, ReactNode, Ref } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | undefined;
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({ label, error, className = "", id, trailing, ref, ...rest }: InputProps) {
  const inputId = id ?? rest.name ?? label;
  const errorId = `${inputId}-error`;
  const classes = ["field__input", error ? "field__input--error" : "", className]
    .filter(Boolean)
    .join(" ");
  const describedBy = error ? errorId : undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>
      {trailing ? (
        <div className="field__input-wrap">
          <input
            ref={ref}
            id={inputId}
            className={classes}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...rest}
          />
          {trailing}
        </div>
      ) : (
        <input
          ref={ref}
          id={inputId}
          className={classes}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      )}
      {error ? (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
