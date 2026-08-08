import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "@/features/auth/api";
import { useAuth } from "@/features/auth/useAuth";
import { usersApi } from "@/features/users/api";
import { MESSAGES } from "@/shared/constants/messages";
import { ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import { hasRole } from "@/shared/lib/auth";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button, ConfirmDialog, ImageUpload, Loader, UserInfoCard } from "@/shared/ui";
import { clientApi } from "./api";
import { BarbershopForm } from "./BarbershopForm";

export function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [registered, setRegistered] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [avatarValue, setAvatarValue] = useState(user?.avatar ?? "");
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [savingAvatar, setSavingAvatar] = useState(false);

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

  async function handleSaveAvatar(): Promise<void> {
    setAvatarError(null);
    setSavingAvatar(true);
    try {
      await usersApi.updateProfile(currentUser.id, { avatar: avatarValue });
      const freshUser = await authApi.me();
      setUser(freshUser);
    } catch (err) {
      setAvatarError(getErrorMessage(err));
    } finally {
      setSavingAvatar(false);
    }
  }

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.PROFILE.TITLE}</h1>

      <div className="profile">
        <div className="profile__panel">
          <UserInfoCard user={currentUser} />
          <div className="profile__avatar-form">
            <ImageUpload
              label={MESSAGES.PROFILE.AVATAR_LABEL}
              value={avatarValue}
              onChange={setAvatarValue}
              error={avatarError ?? undefined}
              previewAlt={currentUser.name}
            />
            <Button onClick={() => void handleSaveAvatar()} loading={savingAvatar}>
              {MESSAGES.PROFILE.AVATAR_SAVE_BUTTON}
            </Button>
          </div>
          {hasRole(currentUser, ROLES.ADMIN) ? (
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
            <BarbershopForm onSuccess={() => setRegistered(true)} />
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
