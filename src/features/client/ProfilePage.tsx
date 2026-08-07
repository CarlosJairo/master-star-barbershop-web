import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/useAuth";
import { usersApi } from "@/features/users/api";
import { MESSAGES } from "@/shared/constants/messages";
import { ROLE_LABELS, ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import { hasRole } from "@/shared/lib/auth";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { formatDate } from "@/shared/lib/format";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Badge, Button, ConfirmDialog, Loader } from "@/shared/ui";
import { clientApi } from "./api";
import { BarbershopForm } from "./BarbershopForm";

export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [registered, setRegistered] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const barbershopsQuery = useQuery({
    queryKey: queryKeys.barbershops,
    queryFn: () => clientApi.listBarbershops(),
  });

  if (!user) return null;

  const currentUser = user;
  const myBarbershop = barbershopsQuery.data?.find(
    (barbershop) => barbershop.ownerId === currentUser.id,
  );

  async function handleDelete(): Promise<void> {
    setConfirmDelete(false);
    setDeleteError(null);
    try {
      await usersApi.delete(currentUser.id);
      await logout().catch(() => undefined);
      void navigate(ROUTES.LOGIN, { replace: true });
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    }
  }

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.PROFILE.TITLE}</h1>

      <div className="profile">
        <div className="profile__panel">
          <div className="profile__avatar" aria-hidden="true">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="profile__name">{user.name}</h2>
          <p className="profile__email">{user.email}</p>
          {user.birthDate ? (
            <p className="profile__line">
              {MESSAGES.AUTH.BIRTH_DATE_LABEL}: {formatDate(user.birthDate)}
            </p>
          ) : null}
          <p className="profile__line">
            {MESSAGES.AUTH.PHONE_LABEL}: {user.phone}
          </p>
          <div className="profile__roles">
            {user.roles.map((role) => (
              <Badge key={role} variant="default">
                {ROLE_LABELS[role]}
              </Badge>
            ))}
          </div>
          {hasRole(user, ROLES.ADMIN) ? (
            <>
              {deleteError ? <Alert variant="error">{deleteError}</Alert> : null}
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                {MESSAGES.PROFILE.DELETE_BUTTON}
              </Button>
            </>
          ) : null}
        </div>

        <div className="profile__panel">
          {barbershopsQuery.isLoading ? (
            <Loader />
          ) : myBarbershop ? (
            <>
              <h2 className="profile__panel-title">{MESSAGES.PROFILE.HAS_BARBERSHOP}</h2>
              <p className="profile__line">{myBarbershop.name}</p>
              <p className="profile__line">
                {myBarbershop.address}, {myBarbershop.city}
              </p>
              <Link
                to={buildRoute(ROUTES.CLIENT.BARBERSHOP_EMPLOYEES, {
                  barbershopId: myBarbershop.id,
                })}
              >
                <Button>{MESSAGES.PROFILE.BARBERSHOP_LINK}</Button>
              </Link>
            </>
          ) : registered ? (
            <Alert variant="success">{MESSAGES.BARBERSHOP_FORM.SUCCESS}</Alert>
          ) : (
            <BarbershopForm onRegistered={() => setRegistered(true)} />
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={MESSAGES.PROFILE.DELETE_BUTTON}
        message={MESSAGES.PROFILE.DELETE_CONFIRM}
        confirmLabel={MESSAGES.PROFILE.DELETE_BUTTON}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      />
    </section>
  );
}
