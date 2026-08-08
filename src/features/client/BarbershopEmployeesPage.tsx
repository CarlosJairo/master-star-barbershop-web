import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/features/auth/useAuth";
import { MESSAGES } from "@/shared/constants/messages";
import { ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import { hasRole } from "@/shared/lib/auth";
import { interpolate } from "@/shared/lib/format";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Button, EmptyState, ErrorState, IconArrowLeft, IconUser, Loader } from "@/shared/ui";
import { clientApi } from "./api";

export function BarbershopEmployeesPage() {
  const { barbershopId = "" } = useParams();
  const { user } = useAuth();

  const barbershopQuery = useQuery({
    queryKey: queryKeys.barbershop(barbershopId),
    queryFn: () => clientApi.getBarbershop(barbershopId),
    enabled: barbershopId.length > 0,
  });

  const employeesQuery = useQuery({
    queryKey: queryKeys.barbershopEmployees(barbershopId),
    queryFn: () => clientApi.listEmployees(barbershopId),
    enabled: barbershopId.length > 0,
  });

  if (barbershopQuery.isLoading || employeesQuery.isLoading) return <Loader />;
  if (barbershopQuery.isError) {
    return <ErrorState onRetry={() => void barbershopQuery.refetch()} />;
  }
  if (employeesQuery.isError) {
    return <ErrorState onRetry={() => void employeesQuery.refetch()} />;
  }

  const barbershop = barbershopQuery.data;
  const employees = employeesQuery.data ?? [];
  const isAdmin = hasRole(user, ROLES.ADMIN);

  return (
    <section className="page">
      <Link to={ROUTES.CLIENT.BARBERSHOPS} className="page__back">
        <IconArrowLeft size={16} /> {MESSAGES.BACK}
      </Link>
      <h1 className="page__title">
        {interpolate(MESSAGES.EMPLOYEES.TITLE, { name: barbershop?.name ?? "" })}
      </h1>

      {employees.length === 0 ? (
        <EmptyState
          message={MESSAGES.EMPLOYEES.NONE}
          action={
            isAdmin ? (
              <Link to={ROUTES.ADMIN.EMPLOYEES}>
                <Button variant="secondary">{MESSAGES.ADMIN.EMPTY_EMPLOYEES_ACTION}</Button>
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="cards-grid">
          {employees.map((employee) => (
            <article key={employee.id} className="employee-card">
              <div className="employee-card__avatar" aria-hidden="true">
                <IconUser size={32} />
              </div>
              <h2 className="employee-card__name">{employee.user.name}</h2>
              <p className="employee-card__specialty">
                {MESSAGES.EMPLOYEES.SPECIALTY}: {employee.specialty}
              </p>
              {employee.description ? (
                <p className="employee-card__description">{employee.description}</p>
              ) : null}
              <Link
                to={buildRoute(ROUTES.CLIENT.EMPLOYEE_SCHEDULE, {
                  barbershopId: barbershop?.id ?? "",
                  employeeId: employee.id,
                })}
              >
                <Button>{MESSAGES.EMPLOYEES.SELECT_BUTTON}</Button>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
