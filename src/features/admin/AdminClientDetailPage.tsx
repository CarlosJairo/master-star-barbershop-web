import { useNavigate, useParams } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { Button, ErrorState, Loader, UserInfoCard } from "@/shared/ui";
import { useUser } from "./hooks";

export function AdminClientDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const userQuery = useUser(userId);

  if (userQuery.isLoading) return <Loader />;
  if (userQuery.isError || !userQuery.data) {
    return <ErrorState onRetry={() => void userQuery.refetch()} />;
  }

  const client = userQuery.data;

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.ADMIN.CLIENT_DETAIL_TITLE}</h1>
      <div className="profile">
        <div className="profile__panel">
          <UserInfoCard user={client} />
        </div>
      </div>
      <Button variant="secondary" onClick={() => void navigate(-1)}>
        {MESSAGES.BACK}
      </Button>
    </section>
  );
}
