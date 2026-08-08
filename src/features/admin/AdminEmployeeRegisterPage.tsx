import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { clientApi } from "@/features/client/api";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import { ErrorState, Loader } from "@/shared/ui";
import { EmployeeForm } from "./EmployeeForm";
import { useMyBarbershop, useUser } from "./hooks";

export function AdminEmployeeRegisterPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const userQuery = useUser(userId);
  const myBarbershopQuery = useMyBarbershop();
  const servicesQuery = useQuery({
    queryKey: queryKeys.services,
    queryFn: () => clientApi.listServices(),
  });

  if (userQuery.isLoading || myBarbershopQuery.isLoading || servicesQuery.isLoading) {
    return <Loader />;
  }
  if (userQuery.isError || !userQuery.data) {
    return <ErrorState onRetry={() => void userQuery.refetch()} />;
  }
  if (myBarbershopQuery.isError || !myBarbershopQuery.data) {
    return <ErrorState onRetry={() => void myBarbershopQuery.refetch()} />;
  }
  if (servicesQuery.isError || !servicesQuery.data) {
    return <ErrorState onRetry={() => void servicesQuery.refetch()} />;
  }

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.ADMIN.REGISTER_EMPLOYEE_TITLE}</h1>
      <EmployeeForm
        barbershopId={myBarbershopQuery.data.id}
        client={userQuery.data}
        services={servicesQuery.data}
        onSuccess={() => {
          void navigate(ROUTES.ADMIN.EMPLOYEES, { state: { registered: true } });
        }}
        onCancel={() => void navigate(-1)}
      />
    </section>
  );
}
