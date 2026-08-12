import { useState } from "react";
import type { ReactNode } from "react";
import { appointmentApi } from "@/features/appointments/api";
import { AppointmentsList } from "@/features/appointments/AppointmentsList";
import { describeMutationError, useChangeAppointmentStatus } from "@/features/appointments/hooks";
import { MESSAGES } from "@/shared/constants/messages";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button, ConfirmDialog } from "@/shared/ui";
import type { Appointment, AppointmentStatus } from "@/shared/types/api";

export function EmployeeAppointmentsPage() {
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

  return (
    <>
      <AppointmentsList
        title={MESSAGES.EMPLOYEE.RESERVATIONS_TITLE}
        emptyMessage={MESSAGES.EMPLOYEE.EMPTY}
        buildQuery={(status: AppointmentStatus | undefined) => ({
          queryKey: queryKeys.appointments(status ? { status } : {}),
          queryFn: () => appointmentApi.list(status ? { status } : {}),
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
