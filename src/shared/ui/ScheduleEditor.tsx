import { MESSAGES } from "@/shared/constants/messages";
import { WEEKDAY_LABELS } from "@/shared/lib/schedule";
import type { ScheduleDayRange } from "@/shared/types/api";

interface ScheduleEditorProps {
  value: ScheduleDayRange[];
  onChange: (next: ScheduleDayRange[]) => void;
  error?: string | undefined;
}

function byDay(schedule: ScheduleDayRange[], day: number): ScheduleDayRange | undefined {
  return schedule.find((entry) => entry.day === day);
}

export function ScheduleEditor({ value, onChange, error }: ScheduleEditorProps) {
  function toggle(day: number, enabled: boolean): void {
    if (enabled) {
      const base = value[0] ?? { day, open: "09:00", close: "18:00" };
      onChange([...value, { day, open: base.open, close: base.close }]);
    } else {
      onChange(value.filter((entry) => entry.day !== day));
    }
  }

  function update(day: number, patch: Partial<Omit<ScheduleDayRange, "day">>): void {
    const existing = byDay(value, day);
    if (existing) {
      onChange(value.map((entry) => (entry.day === day ? { ...entry, ...patch } : entry)));
      return;
    }
    const base = { open: "09:00", close: "18:00" };
    onChange([...value, { day, open: base.open, close: base.close, ...patch }]);
  }

  function applyAll(): void {
    const source = value[0];
    if (!source) return;
    onChange(value.map((entry) => ({ ...entry, open: source.open, close: source.close })));
  }

  return (
    <div className="field">
      <span className="field__label">{MESSAGES.BARBERSHOP_FORM.SCHEDULE_LABEL}</span>
      <div className="schedule-editor">
        <div className="schedule-editor__row schedule-editor__row--head">
          <span className="schedule-editor__cell" />
          <span className="schedule-editor__cell">
            {MESSAGES.BARBERSHOP_FORM.SCHEDULE_OPEN_LABEL}
          </span>
          <span className="schedule-editor__cell">
            {MESSAGES.BARBERSHOP_FORM.SCHEDULE_CLOSE_LABEL}
          </span>
        </div>
        {WEEKDAY_LABELS.map((label, day) => {
          const entry = byDay(value, day);
          const enabled = entry !== undefined;
          return (
            <div key={day} className="schedule-editor__row">
              <label className="schedule-editor__cell schedule-editor__day">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(event) => toggle(day, event.target.checked)}
                  aria-label={`${MESSAGES.BARBERSHOP_FORM.SCHEDULE_ENABLED_LABEL}: ${label}`}
                />
                <span>{label}</span>
              </label>
              <input
                type="time"
                className="field__input"
                disabled={!enabled}
                value={enabled ? entry.open : "09:00"}
                onChange={(event) => update(day, { open: event.target.value })}
                aria-label={`${label} ${MESSAGES.BARBERSHOP_FORM.SCHEDULE_OPEN_LABEL}`}
              />
              <input
                type="time"
                className="field__input"
                disabled={!enabled}
                value={enabled ? entry.close : "18:00"}
                onChange={(event) => update(day, { close: event.target.value })}
                aria-label={`${label} ${MESSAGES.BARBERSHOP_FORM.SCHEDULE_CLOSE_LABEL}`}
              />
            </div>
          );
        })}
        {value.length > 1 ? (
          <button type="button" className="schedule-editor__apply" onClick={applyAll}>
            {MESSAGES.BARBERSHOP_FORM.SCHEDULE_APPLY_ALL}
          </button>
        ) : null}
      </div>
      {error ? <p className="field__error">{error}</p> : null}
    </div>
  );
}
