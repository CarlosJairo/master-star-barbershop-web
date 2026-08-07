import { appointmentApi } from "@/features/appointments/api";
import { AppointmentsList } from "@/features/appointments/AppointmentsList";
import { describeMutationError, useCancelAppointment } from "@/features/appointments/hooks";
import { PayControl } from "@/features/appointments/PayControl";
import { MESSAGES } from "@/shared/constants/messages";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button } from "@/shared/ui";
import type { Appointment, AppointmentStatus } from "@/shared/types/api";

export function AppointmentsPage() {
  const cancelMutation = useCancelAppointment();

  function handleCancel(appointment: Appointment): void {
    if (!window.confirm(MESSAGES.APPOINTMENTS.CANCEL_CONFIRM)) return;
    cancelMutation.mutate(appointment.id);
  }

  function renderActions(appointment: Appointment): React.ReactNode {
    if (appointment.status !== "PENDING") return null;
    return (
      <>
        {!appointment.paid ? <PayControl appointmentId={appointment.id} /> : null}
        <Button
          variant="danger"
          loading={cancelMutation.isPending}
          onClick={() => handleCancel(appointment)}
        >
          {MESSAGES.APPOINTMENTS.CANCEL_BUTTON}
        </Button>
      </>
    );
  }

  return (
    <AppointmentsList
      title={MESSAGES.APPOINTMENTS.TITLE}
      emptyMessage={MESSAGES.APPOINTMENTS.EMPTY}
      buildQuery={(status: AppointmentStatus | undefined) => ({
        queryKey: queryKeys.appointments(status ? { status } : {}),
        queryFn: () => appointmentApi.list(status ? { status } : {}),
      })}
      notice={
        cancelMutation.isError ? (
          <Alert variant="error">{describeMutationError(cancelMutation.error)}</Alert>
        ) : null
      }
      renderActions={renderActions}
    />
  );
}
