import { MESSAGES } from "@/shared/constants/messages";
import { ROLE_LABELS } from "@/shared/constants/roles";
import { formatDate } from "@/shared/lib/format";
import type { User } from "@/shared/types/api";
import { Badge } from "./Badge";

interface UserInfoCardProps {
  user: User;
}

export function UserInfoCard({ user }: UserInfoCardProps) {
  return (
    <>
      {user.avatar ? (
        <img className="profile__avatar-image" src={user.avatar} alt={user.name} />
      ) : (
        <div className="profile__avatar" aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </div>
      )}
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
    </>
  );
}
