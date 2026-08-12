import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { buildRoute } from "@/shared/lib/routes";
import {
  Alert,
  BarbershopCard,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Loader,
} from "@/shared/ui";
import { useDeleteBarbershop, useMyBarbershop } from "./hooks";

export function AdminBarbershopsPage() {
  const myBarbershopQuery = useMyBarbershop();
  const deleteMutation = useDeleteBarbershop();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (myBarbershopQuery.isLoading) return <Loader />;
  if (myBarbershopQuery.isError) {
    return <ErrorState onRetry={() => void myBarbershopQuery.refetch()} />;
  }

  const barbershop = myBarbershopQuery.data;

  if (!barbershop) {
    return (
      <section className="page">
        <h1 className="page__title">{MESSAGES.ADMIN.BARBERSHOPS_TITLE}</h1>
        <EmptyState
          message={MESSAGES.ADMIN.NO_BARBERSHOP}
          action={
            <Link to={ROUTES.CLIENT.PROFILE}>
              <Button>{MESSAGES.PROFILE.REGISTER_BARBERSHOP}</Button>
            </Link>
          }
        />
      </section>
    );
  }

  const handleConfirmDelete = (): void => {
    setConfirmDelete(false);
    deleteMutation.mutate(barbershop.id, {
      onSuccess: () => void navigate(ROUTES.ADMIN.HOME, { replace: true }),
    });
  };

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.ADMIN.BARBERSHOPS_TITLE}</h1>
      {deleteMutation.isError ? (
        <Alert variant="error">{getErrorMessage(deleteMutation.error)}</Alert>
      ) : null}

      <BarbershopCard
        barbershop={barbershop}
        footer={
          <div className="barbershop-card__actions">
            <Link
              to={buildRoute(ROUTES.ADMIN.BARBERSHOP_DETAIL, {
                barbershopId: barbershop.id,
              })}
            >
              <Button>{MESSAGES.ADMIN.VIEW_BARBERSHOP_BUTTON}</Button>
            </Link>
            <Link
              to={buildRoute(ROUTES.ADMIN.BARBERSHOP_EDIT, {
                barbershopId: barbershop.id,
              })}
            >
              <Button variant="secondary">{MESSAGES.ADMIN.EDIT_BARBERSHOP_BUTTON}</Button>
            </Link>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              {MESSAGES.ADMIN.DELETE_BARBERSHOP_BUTTON}
            </Button>
          </div>
        }
      />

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
