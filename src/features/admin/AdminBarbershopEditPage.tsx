import { useNavigate, useParams } from "react-router-dom";
import { BarbershopForm } from "@/features/client/BarbershopForm";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { buildRoute } from "@/shared/lib/routes";
import { ErrorState, Loader } from "@/shared/ui";
import { useBarbershop } from "./hooks";

export function AdminBarbershopEditPage() {
  const { barbershopId } = useParams<{ barbershopId: string }>();
  const navigate = useNavigate();
  const barbershopQuery = useBarbershop(barbershopId);

  if (barbershopQuery.isLoading) return <Loader />;
  if (barbershopQuery.isError || !barbershopQuery.data) {
    return <ErrorState onRetry={() => void barbershopQuery.refetch()} />;
  }

  const barbershop = barbershopQuery.data;

  function handleSuccess(): void {
    void navigate(buildRoute(ROUTES.ADMIN.BARBERSHOP_DETAIL, { barbershopId: barbershop.id }), {
      replace: true,
    });
  }

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.BARBERSHOP_FORM.EDIT_TITLE}</h1>
      <BarbershopForm barbershop={barbershop} onSuccess={handleSuccess} />
    </section>
  );
}
