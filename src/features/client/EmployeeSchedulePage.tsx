import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { formatDate, formatPrice, formatTime, interpolate } from "@/shared/lib/format";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button, EmptyState, ErrorState, IconArrowLeft, Loader } from "@/shared/ui";
import type { TimeSlot } from "@/shared/types/api";
import { clientApi } from "./api";
import { describeMutationError, useCreateAppointment } from "@/features/appointments/hooks";

export function EmployeeSchedulePage() {
  const { barbershopId = "", employeeId = "" } = useParams();
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const employeeQuery = useQuery({
    queryKey: queryKeys.employee(employeeId),
    queryFn: () => clientApi.getEmployee(employeeId),
    enabled: employeeId.length > 0,
  });

  const schedulesQuery = useQuery({
    queryKey: queryKeys.employeeSchedules(employeeId),
    queryFn: () => clientApi.listEmployeeSchedules(employeeId),
    enabled: employeeId.length > 0,
  });

  const createMutation = useCreateAppointment();

  const employee = employeeQuery.data;

  const services = useMemo(() => employee?.services ?? [], [employee]);
  const schedules = schedulesQuery.data ?? [];

  const total = useMemo(
    () =>
      services
        .filter((service) => selectedServiceIds.includes(service.id))
        .reduce((sum, service) => sum + Number(service.price), 0),
    [services, selectedServiceIds],
  );

  function toggleService(serviceId: string): void {
    setValidationError(null);
    setSelectedServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId],
    );
  }

  function toggleSlot(slot: TimeSlot): void {
    if (!slot.available) return;
    setValidationError(null);
    setSelectedSlotId((current) => (current === slot.id ? null : slot.id));
  }

  function handleConfirm(): void {
    if (selectedServiceIds.length === 0) {
      setValidationError(MESSAGES.SCHEDULE.REQUIRED_SERVICE);
      return;
    }
    if (!selectedSlotId) {
      setValidationError(MESSAGES.SCHEDULE.REQUIRED_SLOT);
      return;
    }
    setValidationError(null);
    createMutation.mutate({
      employeeId,
      barbershopId,
      serviceIds: selectedServiceIds,
      timeSlotId: selectedSlotId,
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
            <h2 className="schedule__heading">{MESSAGES.SCHEDULE.SELECT_SLOT}</h2>
            {schedules.length === 0 ? (
              <EmptyState message={MESSAGES.SCHEDULE.NO_SLOTS} />
            ) : (
              <div className="schedule__days">
                {schedules.map((day) => (
                  <div key={day.date} className="schedule__day">
                    <h3 className="schedule__day-title">{formatDate(day.date)}</h3>
                    <div className="schedule__slots">
                      {day.slots.map((slot) => {
                        const selected = slot.id === selectedSlotId;
                        return (
                          <button
                            key={slot.id}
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
                          >
                            {formatTime(slot.startTime)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="schedule__summary">
            <div className="schedule__total">
              <span>{MESSAGES.SCHEDULE.TOTAL}:</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            {validationError ? <Alert variant="error">{validationError}</Alert> : null}
            {createMutation.isError ? (
              <Alert variant="error">{describeMutationError(createMutation.error)}</Alert>
            ) : null}
            <Button
              onClick={handleConfirm}
              loading={createMutation.isPending}
              disabled={schedules.length === 0}
            >
              {MESSAGES.SCHEDULE.CONFIRM_BUTTON}
            </Button>
          </section>
        </div>
      )}
    </section>
  );
}
