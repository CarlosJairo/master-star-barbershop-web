import { AppointmentsList } from "@/features/appointments/AppointmentsList";
import {
  describeMutationError,
  useCancelAppointment,
  useCompleteAppointment,
} from "@/features/appointments/hooks";
import { PayControl } from "@/features/appointments/PayControl";
import { MESSAGES } from "@/shared/constants/messages";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button, ConfirmDialog, ErrorState, Loader } from "@/shared/ui";
import type { Appointment, AppointmentStatus } from "@/shared/types/api";
import { adminApi } from "./api";
import { useMyBarbershop } from "./hooks";
import { useState } from "react";

export function AdminReservationsPage() {
  const myBarbershopQuery = useMyBarbershop();
  const cancelMutation = useCancelAppointment();
  const completeMutation = useCompleteAppointment();
  const [confirmTarget, setConfirmTarget] = useState<Appointment | null>(null);

  function handleConfirmCancel(): void {
    if (!confirmTarget) return;
    cancelMutation.mutate(confirmTarget.id);
    setConfirmTarget(null);
  }

  function renderActions(appointment: Appointment): React.ReactNode {
    if (appointment.status !== "PENDING") return null;
    return (
      <>
        {!appointment.paid ? <PayControl appointmentId={appointment.id} /> : null}
        <Button
          variant="secondary"
          loading={completeMutation.isPending}
          onClick={() => completeMutation.mutate(appointment.id)}
        >
          {MESSAGES.APPOINTMENTS.COMPLETE_BUTTON}
        </Button>
        <Button variant="danger" onClick={() => setConfirmTarget(appointment)}>
          {MESSAGES.APPOINTMENTS.CANCEL_BUTTON}
        </Button>
      </>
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
