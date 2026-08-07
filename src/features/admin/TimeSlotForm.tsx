import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MESSAGES } from "@/shared/constants/messages";
import { addDays, toISODate } from "@/shared/lib/dates";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input, Select } from "@/shared/ui";
import type { SlotDurationMinutes } from "@/shared/types/api";
import { adminApi } from "./api";
import { timeSlotSchema, type TimeSlotFormValues } from "./validation";

const WEEKDAY_INDEXES = [1, 2, 3, 4, 5, 6, 0] as const;

const DURATION_OPTIONS: { value: string; label: string }[] = [
  { value: "15", label: "15 min" },
  { value: "30", label: "30 min" },
  { value: "45", label: "45 min" },
  { value: "60", label: "60 min" },
];

function weekdayLabel(index: number): string {
  const reference = new Date(2023, 0, 1 + index);
  return reference.toLocaleDateString("es-ES", { weekday: "long" });
}

interface TimeSlotFormProps {
  barbershopId: string;
  employeeId: string;
  onGenerated: () => void;
}

export function TimeSlotForm({ barbershopId, employeeId, onGenerated }: TimeSlotFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const today = toISODate(new Date());
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TimeSlotFormValues>({
    resolver: zodResolver(timeSlotSchema),
    defaultValues: {
      weekdays: [1, 2, 3, 4, 5],
      startTime: "09:00",
      endTime: "18:00",
      slotDurationMinutes: "60",
      fromDate: today,
      toDate: toISODate(addDays(new Date(), 6)),
    },
    mode: "onTouched",
  });

  const selectedWeekdays = watch("weekdays");

  function toggleWeekday(index: number): void {
    const next = selectedWeekdays.includes(index)
      ? selectedWeekdays.filter((day) => day !== index)
      : [...selectedWeekdays, index].sort();
    setValue("weekdays", next, { shouldValidate: true });
  }

  async function submitForm(values: TimeSlotFormValues): Promise<void> {
    setError(null);
    setSuccess(false);
    try {
      await adminApi.generateTimeSlots(barbershopId, employeeId, {
        weekdays: values.weekdays,
        startTime: values.startTime,
        endTime: values.endTime,
        slotDurationMinutes: Number(values.slotDurationMinutes) as SlotDurationMinutes,
        fromDate: values.fromDate,
        toDate: values.toDate || values.fromDate,
      });
      setSuccess(true);
      onGenerated();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <form
      className="form"
      onSubmit={(event) => void handleSubmit((values) => void submitForm(values))(event)}
    >
      {error ? <Alert variant="error">{error}</Alert> : null}
      {success ? <Alert variant="success">{MESSAGES.TIMESLOT.SUCCESS}</Alert> : null}

      <div className="field">
        <p className="field__label" id="time-slot-weekdays-label">
          {MESSAGES.TIMESLOT.WEEKDAYS_LABEL}
        </p>
        <div className="schedule__services" role="group" aria-labelledby="time-slot-weekdays-label">
          {WEEKDAY_INDEXES.map((index) => {
            const selected = selectedWeekdays.includes(index);
            return (
              <button
                key={index}
                type="button"
                className={["schedule__service", selected ? "schedule__service--selected" : ""]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => toggleWeekday(index)}
                aria-pressed={selected}
              >
                <span className="schedule__service-name">{weekdayLabel(index)}</span>
              </button>
            );
          })}
        </div>
        {errors.weekdays?.message ? (
          <p className="field__error">{errors.weekdays.message}</p>
        ) : null}
      </div>

      <div className="schedule__slots">
        <Input
          {...register("startTime")}
          label={MESSAGES.TIMESLOT.START_LABEL}
          type="time"
          error={errors.startTime?.message}
        />
        <Input
          {...register("endTime")}
          label={MESSAGES.TIMESLOT.END_LABEL}
          type="time"
          error={errors.endTime?.message}
        />
      </div>

      <Select
        {...register("slotDurationMinutes")}
        label={MESSAGES.TIMESLOT.DURATION_LABEL}
        options={DURATION_OPTIONS}
        error={errors.slotDurationMinutes?.message}
      />

      <Input
        {...register("fromDate")}
        label={MESSAGES.TIMESLOT.FROM_LABEL}
        type="date"
        error={errors.fromDate?.message}
      />
      <Input
        {...register("toDate")}
        label={MESSAGES.TIMESLOT.TO_LABEL}
        type="date"
        error={errors.toDate?.message}
      />

      <Button type="submit" loading={isSubmitting}>
        {MESSAGES.TIMESLOT.SUBMIT_BUTTON}
      </Button>
    </form>
  );
}
