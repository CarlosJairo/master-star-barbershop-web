import { useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { COLOMBIAN_CITIES } from "@/shared/constants/cities";
import { MESSAGES } from "@/shared/constants/messages";
import { findCityMatch, normalizeCity } from "@/shared/lib/cities";

const MAX_SUGGESTIONS = 8;

interface CityComboboxProps {
  label: string;
  placeholder?: string;
  value?: string | undefined;
  onChange: (value: string) => void;
  error?: string | undefined;
  disabled?: boolean;
  trailing?: ReactNode;
}

export function CityCombobox({
  label,
  placeholder,
  value,
  onChange,
  error,
  disabled,
  trailing,
}: CityComboboxProps) {
  const generatedId = useId();
  const inputId = `city-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [prevValue, setPrevValue] = useState(value ?? "");
  const [query, setQuery] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  if (prevValue !== value) {
    setPrevValue(value ?? "");
    setQuery(value ?? "");
  }

  const matches = COLOMBIAN_CITIES.filter((city) =>
    normalizeCity(city).includes(normalizeCity(query)),
  ).slice(0, MAX_SUGGESTIONS);

  function select(city: string): void {
    setQuery(city);
    setOpen(false);
    setActiveIndex(-1);
    onChange(city);
  }

  function handleChange(next: string): void {
    setQuery(next);
    setOpen(true);
    setActiveIndex(-1);
  }

  function handleBlur(): void {
    const match = findCityMatch(query);
    if (match) {
      setQuery(match);
      setOpen(false);
      setActiveIndex(-1);
      onChange(match);
    } else if (!normalizeCity(query)) {
      setQuery("");
      setOpen(false);
      setActiveIndex(-1);
      onChange("");
    } else {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      setOpen(true);
      setActiveIndex(matches.length > 0 ? 0 : -1);
      event.preventDefault();
      return;
    }
    if (event.key === "ArrowDown") {
      setActiveIndex((index) => (index + 1) % Math.max(matches.length, 1));
      event.preventDefault();
    } else if (event.key === "ArrowUp") {
      setActiveIndex((index) => (index <= 0 ? Math.max(matches.length - 1, 0) : index - 1));
      event.preventDefault();
    } else if (event.key === "Enter") {
      const match = open && matches.length > 0 ? matches[activeIndex] : undefined;
      if (activeIndex >= 0 && match !== undefined) {
        select(match);
      }
      event.preventDefault();
    } else if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  const inputClasses = [
    "field__input",
    trailing ? "combobox__input--trailing" : "",
    error ? "field__input--error" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>
      <div className="combobox">
        <input
          ref={inputRef}
          id={inputId}
          role="combobox"
          className={inputClasses}
          placeholder={placeholder}
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && activeIndex >= 0 && matches[activeIndex]
              ? `${listboxId}-option-${activeIndex}`
              : undefined
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          autoComplete="off"
          disabled={disabled}
        />
        {trailing}
        {open ? (
          <ul id={listboxId} role="listbox" className="combobox__listbox">
            {matches.length === 0 ? (
              <li className="combobox__option combobox__option--empty" role="option">
                {MESSAGES.VALIDATION.CITY_NO_MATCH}
              </li>
            ) : (
              matches.map((city, index) => (
                <li
                  key={city}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`combobox__option${
                    index === activeIndex ? " combobox__option--active" : ""
                  }`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(city)}
                >
                  {city}
                </li>
              ))
            )}
          </ul>
        ) : null}
      </div>
      {error ? (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
