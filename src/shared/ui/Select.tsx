import type { SelectHTMLAttributes } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string | undefined;
  placeholder?: string;
}

export function Select({
  label,
  options,
  error,
  className = "",
  id,
  placeholder,
  ...rest
}: SelectProps) {
  const selectId = id ?? rest.name ?? label;
  const errorId = `${selectId}-error`;
  const classes = ["field__input", error ? "field__input--error" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="field">
      {label ? (
        <label className="field__label" htmlFor={selectId}>
          {label}
        </label>
      ) : null}
      <select
        id={selectId}
        className={classes}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
