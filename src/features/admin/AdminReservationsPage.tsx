import { Link } from "react-router-dom";
import { AppointmentsList } from "@/features/appointments/AppointmentsList";
import { describeMutationError, useChangeAppointmentStatus } from "@/features/appointments/hooks";
import { PayControl } from "@/features/appointments/PayControl";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button, ConfirmDialog, ErrorState, Loader } from "@/shared/ui";
import type { Appointment, AppointmentStatus } from "@/shared/types/api";
import { adminApi } from "./api";
import { useMyBarbershop } from "./hooks";
import { useState } from "react";
import type { ReactNode } from "react";

export function AdminReservationsPage() {
  const myBarbershopQuery = useMyBarbershop();
  const cancelMutation = useChangeAppointmentStatus();
  const completeMutation = useChangeAppointmentStatus();
  const reopenMutation = useChangeAppointmentStatus();
  const [confirmTarget, setConfirmTarget] = useState<Appointment | null>(null);

  function handleConfirmCancel(): void {
    if (!confirmTarget) return;
    cancelMutation.mutate({ appointmentId: confirmTarget.id, status: "CANCELLED" });
    setConfirmTarget(null);
  }

  function renderActions(appointment: Appointment): ReactNode {
    if (appointment.status === "PENDING") {
      return (
        <>
          {!appointment.paid ? (
            <PayControl appointmentId={appointment.id} paymentMethod={appointment.paymentMethod} />
          ) : null}
          <Button
            variant="secondary"
            loading={completeMutation.isPending}
            onClick={() =>
              completeMutation.mutate({ appointmentId: appointment.id, status: "COMPLETED" })
            }
          >
            {MESSAGES.APPOINTMENTS.COMPLETE_BUTTON}
          </Button>
          <Button variant="danger" onClick={() => setConfirmTarget(appointment)}>
            {MESSAGES.APPOINTMENTS.CANCEL_BUTTON}
          </Button>
        </>
      );
    }
    return (
      <Button
        variant="secondary"
        loading={reopenMutation.isPending}
        onClick={() => reopenMutation.mutate({ appointmentId: appointment.id, status: "PENDING" })}
      >
        {MESSAGES.APPOINTMENTS.REOPEN_BUTTON}
      </Button>
    );
  }

  if (myBarbershopQuery.isLoading) return <Loader />;
  if (myBarbershopQuery.isError || !myBarbershopQuery.data) {
    return <ErrorState onRetry={() => void myBarbershopQuery.refetch()} />;
  }

  const barbershopId = myBarbershopQuery.data.id;

  return (
    <>
      <AppointmentsList
        title={MESSAGES.ADMIN.RESERVATIONS_TITLE}
        emptyMessage={MESSAGES.APPOINTMENTS.EMPTY}
        buildQuery={(status: AppointmentStatus | undefined) => ({
          queryKey: queryKeys.barbershopAppointments(barbershopId, status),
          queryFn: () => adminApi.listBarbershopAppointments(barbershopId, status),
        })}
        notice={
          <>
            {cancelMutation.isError ? (
              <Alert variant="error">{describeMutationError(cancelMutation.error)}</Alert>
            ) : null}
            {completeMutation.isError ? (
              <Alert variant="error">{describeMutationError(completeMutation.error)}</Alert>
            ) : null}
          </>
        }
        renderActions={renderActions}
        showClient
        renderClientName={(client) => (
          <Link
            className="appointment-card__link"
            to={buildRoute(ROUTES.ADMIN.CLIENT_DETAIL, { userId: client.id })}
          >
            {client.name}
          </Link>
        )}
        renderEmployeeName={(employee) => (
          <Link
            className="appointment-card__link"
            to={buildRoute(ROUTES.ADMIN.EMPLOYEE_DETAIL, { employeeId: employee.id })}
          >
            {employee.user.name}
          </Link>
        )}
      />
      <ConfirmDialog
        open={confirmTarget !== null}
        title={MESSAGES.APPOINTMENTS.CANCEL_BUTTON}
        message={MESSAGES.APPOINTMENTS.CANCEL_CONFIRM}
        loading={cancelMutation.isPending}
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmTarget(null)}
      />
    </>
  );
}
