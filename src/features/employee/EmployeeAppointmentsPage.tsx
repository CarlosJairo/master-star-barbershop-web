import { appointmentApi } from "@/features/appointments/api";
import { AppointmentsList } from "@/features/appointments/AppointmentsList";
import {
  describeMutationError,
  useCancelAppointment,
  useCompleteAppointment,
} from "@/features/appointments/hooks";
import { MESSAGES } from "@/shared/constants/messages";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button } from "@/shared/ui";
import type { Appointment, AppointmentStatus } from "@/shared/types/api";

export function EmployeeAppointmentsPage() {
  const cancelMutation = useCancelAppointment();
  const completeMutation = useCompleteAppointment();

  function handleCancel(appointment: Appointment): void {
    if (!window.confirm(MESSAGES.APPOINTMENTS.CANCEL_CONFIRM)) return;
    cancelMutation.mutate(appointment.id);
  }

  function renderActions(appointment: Appointment): React.ReactNode {
    if (appointment.status !== "PENDING") return null;
    return (
      <>
        <Button
          variant="secondary"
          loading={completeMutation.isPending}
          onClick={() => completeMutation.mutate(appointment.id)}
        >
          {MESSAGES.APPOINTMENTS.COMPLETE_BUTTON}
        </Button>
        <Button variant="danger" onClick={() => handleCancel(appointment)}>
          {MESSAGES.APPOINTMENTS.CANCEL_BUTTON}
        </Button>
      </>
    );
  }

  return (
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
  );
}
