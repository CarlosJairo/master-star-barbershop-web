import { Link, useNavigate, useParams } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { formatDate, formatPrice } from "@/shared/lib/format";
import { buildRoute } from "@/shared/lib/routes";
import { Button, ErrorState, Loader, UserInfoCard } from "@/shared/ui";
import { useEmployee } from "./hooks";

export function AdminEmployeeDetailPage() {
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();
  const employeeQuery = useEmployee(employeeId);

  if (employeeQuery.isLoading) return <Loader />;
  if (employeeQuery.isError || !employeeQuery.data) {
    return <ErrorState onRetry={() => void employeeQuery.refetch()} />;
  }

  const employee = employeeQuery.data;

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.ADMIN.EMPLOYEE_DETAIL_TITLE}</h1>
      <div className="profile">
        <div className="profile__panel">
          <UserInfoCard user={employee.user} />
        </div>

        <div className="profile__panel">
          <h2 className="profile__panel-title">{MESSAGES.EMPLOYEES.SPECIALTY}</h2>
          <p className="profile__line">{employee.specialty}</p>
          {employee.description ? (
            <>
              <h2 className="profile__panel-title">
                {MESSAGES.ADMIN.EMPLOYEE_FORM.DESCRIPTION_LABEL}
              </h2>
              <p className="profile__line">{employee.description}</p>
            </>
          ) : null}
          <h2 className="profile__panel-title">{MESSAGES.ADMIN.EMPLOYEE_FORM.HIRE_DATE_LABEL}</h2>
          <p className="profile__line">{formatDate(employee.hireDate)}</p>
          <h2 className="profile__panel-title">{MESSAGES.ADMIN.EMPLOYEE_FORM.BASE_SALARY_LABEL}</h2>
          <p className="profile__line">{formatPrice(employee.baseSalary)}</p>
          <h2 className="profile__panel-title">{MESSAGES.ADMIN.EMPLOYEE_FORM.ADDRESS_LABEL}</h2>
          <p className="profile__line">{employee.address}</p>
          <h2 className="profile__panel-title">{MESSAGES.ADMIN.EMPLOYEE_FORM.SERVICES_LABEL}</h2>
          {employee.services.length === 0 ? (
            <p className="profile__line">{MESSAGES.EMPTY}</p>
          ) : (
            <ul className="appointment-card__service-list">
              {employee.services.map((service) => (
                <li key={service.id} className="appointment-card__service">
                  <span>{service.name}</span>
                  <span>{formatPrice(service.price)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link
            to={buildRoute(ROUTES.ADMIN.BARBERSHOP_DETAIL, {
              barbershopId: employee.barbershopId,
            })}
          >
            <Button>{MESSAGES.ADMIN.VIEW_BARBERSHOP_BUTTON}</Button>
          </Link>
        </div>
      </div>
      <Button variant="secondary" onClick={() => void navigate(-1)}>
        {MESSAGES.BACK}
      </Button>
    </section>
  );
}
