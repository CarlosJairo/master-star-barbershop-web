import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { addDays, toISODate } from "@/shared/lib/dates";
import { formatDate, formatPrice, formatTime, interpolate } from "@/shared/lib/format";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button, EmptyState, ErrorState, IconArrowLeft, Loader, Select } from "@/shared/ui";
import type { PaymentMethod, TimeSlot } from "@/shared/types/api";
import { describeMutationError, useCreateAppointment } from "@/features/appointments/hooks";
import { PAYMENT_METHODS } from "@/features/appointments/api";
import { clientApi } from "./api";

const DAYS_AHEAD = 14;

interface DayOption {
  iso: string;
  weekday: string;
  dayNumber: string;
  month: string;
}

function buildDayOptions(): DayOption[] {
  const result: DayOption[] = [];
  const today = new Date();
  for (let i = 0; i < DAYS_AHEAD; i += 1) {
    const date = addDays(today, i);
    result.push({
      iso: toISODate(date),
      weekday: date.toLocaleDateString("es-ES", { weekday: "short" }),
      dayNumber: String(date.getDate()),
      month: date.toLocaleDateString("es-ES", { month: "short" }),
    });
  }
  return result;
}

function getHour(slot: TimeSlot): number {
  return new Date(slot.startTime).getHours();
}

export function EmployeeSchedulePage() {
  const { barbershopId = "", employeeId = "" } = useParams();
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>(toISODate(new Date()));
  const [selectedStartTime, setSelectedStartTime] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [validationError, setValidationError] = useState<string | null>(null);

  const employeeQuery = useQuery({
    queryKey: queryKeys.employee(employeeId),
    queryFn: () => clientApi.getEmployee(employeeId),
    enabled: employeeId.length > 0,
  });

  const createMutation = useCreateAppointment();

  const employee = employeeQuery.data;

  const services = useMemo(() => employee?.services ?? [], [employee]);

  const totalDuration = useMemo(
    () =>
      services
        .filter((service) => selectedServiceIds.includes(service.id))
        .reduce((sum, service) => sum + service.durationMinutes, 0),
    [services, selectedServiceIds],
  );

  const requestDuration = totalDuration > 0 ? totalDuration : undefined;

  const schedulesQuery = useQuery({
    queryKey: queryKeys.employeeSchedules(employeeId, selectedDay, selectedDay, requestDuration),
    queryFn: () =>
      clientApi.listEmployeeSchedules(employeeId, selectedDay, selectedDay, requestDuration),
    enabled: employeeId.length > 0,
  });

  const days = useMemo(() => buildDayOptions(), []);
  const slots = useMemo(() => schedulesQuery.data?.[0]?.slots ?? [], [schedulesQuery.data]);

  const slotGroups = useMemo(
    () => [
      { label: MESSAGES.SCHEDULE.MORNING, slots: slots.filter((slot) => getHour(slot) < 12) },
      {
        label: MESSAGES.SCHEDULE.AFTERNOON,
        slots: slots.filter((slot) => getHour(slot) >= 12 && getHour(slot) < 18),
      },
      { label: MESSAGES.SCHEDULE.EVENING, slots: slots.filter((slot) => getHour(slot) >= 18) },
    ],
    [slots],
  );

  const total = useMemo(
    () =>
      services
        .filter((service) => selectedServiceIds.includes(service.id))
        .reduce((sum, service) => sum + Number(service.price), 0),
    [services, selectedServiceIds],
  );

  const selectedSlot = useMemo(
    () => slots.find((slot) => slot.startTime === selectedStartTime) ?? null,
    [slots, selectedStartTime],
  );

  function toggleService(serviceId: string): void {
    setValidationError(null);
    setSelectedServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId],
    );
  }

  function handleDayChange(iso: string): void {
    setSelectedDay(iso);
    setSelectedStartTime(null);
    setValidationError(null);
  }

  function toggleSlot(slot: TimeSlot): void {
    if (!slot.available) return;
    setValidationError(null);
    setSelectedStartTime((current) => (current === slot.startTime ? null : slot.startTime));
  }

  function handleConfirm(): void {
    if (selectedServiceIds.length === 0) {
      setValidationError(MESSAGES.SCHEDULE.REQUIRED_SERVICE);
      return;
    }
    if (!selectedStartTime) {
      setValidationError(MESSAGES.SCHEDULE.REQUIRED_SLOT);
      return;
    }
    setValidationError(null);
    createMutation.mutate({
      employeeId,
      barbershopId,
      serviceIds: selectedServiceIds,
      scheduledFor: selectedStartTime,
      paymentMethod,
    });
  }

  if (employeeQuery.isLoading || schedulesQuery.isLoading) return <Loader />;
  if (employeeQuery.isError) return <ErrorState onRetry={() => void employeeQuery.refetch()} />;
  if (schedulesQuery.isError) {
    return <ErrorState onRetry={() => void schedulesQuery.refetch()} />;
  }

  return (
    <section className="page">
      <Link
        to={buildRoute(ROUTES.CLIENT.BARBERSHOP_EMPLOYEES, { barbershopId })}
        className="page__back"
      >
        <IconArrowLeft size={16} /> {MESSAGES.BACK}
      </Link>
      <h1 className="page__title">
        {interpolate(MESSAGES.SCHEDULE.TITLE, { name: employee?.user.name ?? "" })}
      </h1>

      {createMutation.isSuccess ? (
        <div className="schedule__success">
          <Alert variant="success">{MESSAGES.SCHEDULE.SUCCESS}</Alert>
          <Link to={ROUTES.CLIENT.APPOINTMENTS}>
            <Button>{MESSAGES.APPOINTMENTS.TITLE}</Button>
          </Link>
        </div>
      ) : (
        <div className="schedule">
          <section className="schedule__section">
            <h2 className="schedule__heading">{MESSAGES.SCHEDULE.SELECT_SERVICES}</h2>
            {services.length === 0 ? (
              <EmptyState message={MESSAGES.SCHEDULE.NO_SLOTS} />
            ) : (
              <div className="schedule__services">
                {services.map((service) => {
                  const selected = selectedServiceIds.includes(service.id);
                  return (
                    <button
                      key={service.id}
                      type="button"
                      className={[
                        "schedule__service",
                        selected ? "schedule__service--selected" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => toggleService(service.id)}
                      aria-pressed={selected}
                    >
                      <span className="schedule__service-name">{service.name}</span>
                      <span className="schedule__service-price">{formatPrice(service.price)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="schedule__section">
            <h2 className="schedule__heading">{MESSAGES.SCHEDULE.SELECT_DAY}</h2>
            <div
              className="schedule__day-strip"
              role="group"
              aria-label={MESSAGES.SCHEDULE.SELECT_DAY}
            >
              {days.map((day) => {
                const selected = day.iso === selectedDay;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    className={[
                      "schedule__day-pill",
                      selected ? "schedule__day-pill--selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => handleDayChange(day.iso)}
                    aria-pressed={selected}
                  >
                    <span className="schedule__day-pill-weekday">{day.weekday}</span>
                    <span className="schedule__day-pill-number">{day.dayNumber}</span>
                    <span className="schedule__day-pill-month">{day.month}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="schedule__section">
            <h2 className="schedule__heading">
              {MESSAGES.SCHEDULE.SELECT_SLOT} · {formatDate(selectedDay)}
            </h2>
            {slots.length === 0 ? (
              <EmptyState message={MESSAGES.SCHEDULE.NO_AVAILABLE_DAY} />
            ) : (
              <div className="schedule__groups">
                {slotGroups.map(
                  (group) =>
                    group.slots.length > 0 && (
                      <div key={group.label} className="schedule__group">
                        <h3 className="schedule__group-title">{group.label}</h3>
                        <div className="schedule__slots">
                          {group.slots.map((slot) => {
                            const selected = slot.startTime === selectedStartTime;
                            return (
                              <button
                                key={slot.startTime}
                                type="button"
                                disabled={!slot.available}
                                className={[
                                  "schedule__slot",
                                  selected ? "schedule__slot--selected" : "",
                                  slot.available ? "" : "schedule__slot--taken",
                                ]
                                  .filter(Boolean)
                                  .join(" ")}
                                onClick={() => toggleSlot(slot)}
                                aria-pressed={selected}
                              >
                                {formatTime(slot.startTime)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ),
                )}
              </div>
            )}
          </section>

          <section className="schedule__summary">
            <div className="schedule__total">
              <span>{MESSAGES.SCHEDULE.TOTAL}:</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <p className="schedule__summary-line">
              {MESSAGES.SCHEDULE.DURATION_LABEL}:{" "}
              {interpolate(MESSAGES.SCHEDULE.DURATION_MINUTES, {
                minutes: String(totalDuration),
              })}
            </p>
            <Select
              label={MESSAGES.PAYMENT.METHOD_LABEL}
              name="paymentMethod"
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}
              options={PAYMENT_METHODS}
            />
            {selectedSlot ? (
              <p className="schedule__summary-line">
                {formatDate(selectedDay)} · {formatTime(selectedSlot.startTime)}
              </p>
            ) : null}
            {validationError ? <Alert variant="error">{validationError}</Alert> : null}
            {createMutation.isError ? (
              <Alert variant="error">{describeMutationError(createMutation.error)}</Alert>
            ) : null}
            <Button
              onClick={handleConfirm}
              loading={createMutation.isPending}
              disabled={slots.length === 0}
            >
              {MESSAGES.SCHEDULE.CONFIRM_BUTTON}
            </Button>
          </section>
        </div>
      )}
    </section>
  );
}
