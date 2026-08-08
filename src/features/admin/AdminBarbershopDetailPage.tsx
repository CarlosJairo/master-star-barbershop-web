import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { clientApi } from "@/features/client/api";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import {
  Alert,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconClock,
  IconMapPin,
  IconScissors,
  IconUser,
  Loader,
} from "@/shared/ui";
import { useBarbershop, useDeleteBarbershop } from "./hooks";

export function AdminBarbershopDetailPage() {
  const { barbershopId } = useParams<{ barbershopId: string }>();
  const navigate = useNavigate();
  const barbershopQuery = useBarbershop(barbershopId);
  const deleteMutation = useDeleteBarbershop();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const employeesQuery = useQuery({
    queryKey: queryKeys.barbershopEmployees(barbershopId ?? ""),
    queryFn: () => clientApi.listEmployees(barbershopId ?? ""),
    enabled: barbershopId !== undefined,
  });

  if (barbershopQuery.isLoading) return <Loader />;
  if (barbershopQuery.isError || !barbershopQuery.data) {
    return <ErrorState onRetry={() => void barbershopQuery.refetch()} />;
  }

  const barbershop = barbershopQuery.data;
  const employees = employeesQuery.data ?? [];

  const handleConfirmDelete = (): void => {
    setConfirmDelete(false);
    deleteMutation.mutate(barbershop.id, {
      onSuccess: () => void navigate(ROUTES.ADMIN.BARBERSHOP, { replace: true }),
    });
  };

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.ADMIN.BARBERSHOP_DETAIL_TITLE}</h1>
      {deleteMutation.isError ? (
        <Alert variant="error">{getErrorMessage(deleteMutation.error)}</Alert>
      ) : null}

      <article className="barbershop-card">
        {barbershop.profilePhoto ? (
          <img
            src={barbershop.profilePhoto}
            alt={barbershop.name}
            className="barbershop-card__photo"
          />
        ) : (
          <div className="barbershop-card__photo barbershop-card__photo--placeholder">
            <IconScissors size={40} />
          </div>
        )}
        <div className="barbershop-card__body">
          <h2 className="barbershop-card__name">{barbershop.name}</h2>
          <p className="barbershop-card__line">
            <IconMapPin size={16} /> {barbershop.address}, {barbershop.city}
          </p>
          <p className="barbershop-card__line">
            <IconClock size={16} /> {MESSAGES.BARBERSHOPS.SCHEDULE_WEEK}: {barbershop.weekSchedule}
          </p>
          <p className="barbershop-card__line">
            <IconClock size={16} /> {MESSAGES.BARBERSHOPS.SCHEDULE_WEEKEND}:{" "}
            {barbershop.weekendSchedule}
          </p>
          <div className="barbershop-card__actions">
            <Link
              to={buildRoute(ROUTES.ADMIN.BARBERSHOP_EDIT, {
                barbershopId: barbershop.id,
              })}
            >
              <Button>{MESSAGES.ADMIN.EDIT_BARBERSHOP_BUTTON}</Button>
            </Link>
            <Link to={ROUTES.ADMIN.RESERVATIONS}>
              <Button variant="secondary">{MESSAGES.ADMIN.RESERVATIONS_LINK}</Button>
            </Link>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              {MESSAGES.ADMIN.DELETE_BARBERSHOP_BUTTON}
            </Button>
          </div>
        </div>
      </article>

      <section className="admin-section">
        <h2 className="admin-section__title">{MESSAGES.ADMIN.EMPLOYEES_DETAIL_LABEL}</h2>
        {employees.length === 0 ? (
          <EmptyState message={MESSAGES.ADMIN.EMPTY_EMPLOYEES} />
        ) : (
          <div className="cards-grid">
            {employees.map((employee) => (
              <article key={employee.id} className="employee-card">
                <div className="employee-card__avatar" aria-hidden="true">
                  <IconUser size={32} />
                </div>
                <h3 className="employee-card__name">{employee.user.name}</h3>
                <p className="employee-card__specialty">
                  {MESSAGES.EMPLOYEES.SPECIALTY}: {employee.specialty}
                </p>
                <Link to={buildRoute(ROUTES.ADMIN.EMPLOYEE_DETAIL, { employeeId: employee.id })}>
                  <Button variant="secondary">{MESSAGES.ADMIN.EMPLOYEE_DETAIL_BUTTON}</Button>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmDelete}
        title={MESSAGES.ADMIN.DELETE_BARBERSHOP_BUTTON}
        message={MESSAGES.ADMIN.DELETE_BARBERSHOP_CONFIRM}
        confirmLabel={MESSAGES.ADMIN.DELETE_BARBERSHOP_BUTTON}
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </section>
  );
}
