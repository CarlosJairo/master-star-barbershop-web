import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { clientApi } from "@/features/client/api";
import { usersApi } from "@/features/users/api";
import { MESSAGES } from "@/shared/constants/messages";
import { ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import { addDays, toISODate } from "@/shared/lib/dates";
import { formatDate, formatTime } from "@/shared/lib/format";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import {
  Alert,
  Button,
  EmptyState,
  ErrorState,
  IconClock,
  IconSearch,
  IconUser,
  Input,
  Loader,
} from "@/shared/ui";
import type { Employee, User } from "@/shared/types/api";
import { EmployeeForm } from "./EmployeeForm";
import { TimeSlotForm } from "./TimeSlotForm";
import { useMyBarbershop } from "./hooks";

export function AdminEmployeesPage() {
  const myBarbershopQuery = useMyBarbershop();
  const [search, setSearch] = useState("");
  const [searchedClients, setSearchedClients] = useState<User[] | null>(null);
  const [selectedClient, setSelectedClient] = useState<User | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [scheduleEmployee, setScheduleEmployee] = useState<Employee | null>(null);

  const barbershopId = myBarbershopQuery.data?.id;

  const employeesQuery = useQuery({
    queryKey: queryKeys.barbershopEmployees(barbershopId ?? ""),
    queryFn: () => clientApi.listEmployees(barbershopId ?? ""),
    enabled: barbershopId !== undefined,
  });

  const servicesQuery = useQuery({
    queryKey: queryKeys.services,
    queryFn: () => clientApi.listServices(),
  });

  const agendaFrom = toISODate(new Date());
  const agendaTo = toISODate(addDays(new Date(), 13));

  const agendaQuery = useQuery({
    queryKey: queryKeys.employeeSchedules(scheduleEmployee?.id ?? "", agendaFrom, agendaTo),
    queryFn: () =>
      clientApi.listEmployeeSchedules(scheduleEmployee?.id ?? "", agendaFrom, agendaTo),
    enabled: scheduleEmployee !== null,
  });

  async function handleSearch(): Promise<void> {
    setSearchError(null);
    setSelectedClient(null);
    try {
      const clients = await usersApi.list({ role: ROLES.USER, search: search.trim() });
      setSearchedClients(clients);
    } catch (err) {
      setSearchError(getErrorMessage(err));
    }
  }

  function handleRegisterSuccess(): void {
    setSelectedClient(null);
    setSearchedClients(null);
    setRegisterSuccess(true);
    void myBarbershopQuery.refetch();
    void employeesQuery.refetch();
  }

  if (myBarbershopQuery.isLoading) return <Loader />;
  if (myBarbershopQuery.isError || !myBarbershopQuery.data) {
    return <ErrorState onRetry={() => void myBarbershopQuery.refetch()} />;
  }
  if (employeesQuery.isError) return <ErrorState onRetry={() => void employeesQuery.refetch()} />;

  const employees = employeesQuery.data ?? [];
  const agenda = agendaQuery.data ?? [];

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.ADMIN.EMPLOYEES_TITLE}</h1>

      {registerSuccess ? (
        <Alert variant="success">{MESSAGES.ADMIN.REGISTER_EMPLOYEE_SUCCESS}</Alert>
      ) : null}

      <section className="admin-section" id="admin-register">
        <h2 className="admin-section__title">{MESSAGES.ADMIN.REGISTER_EMPLOYEE_BUTTON}</h2>
        {searchError ? <Alert variant="error">{searchError}</Alert> : null}

        <div className="admin-search">
          <Input
            label={MESSAGES.ADMIN.SEARCH_CLIENT_LABEL}
            name="clientSearch"
            placeholder={MESSAGES.ADMIN.SEARCH_CLIENT_PLACEHOLDER}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button onClick={() => void handleSearch()}>
            <IconSearch size={16} />
            {MESSAGES.ADMIN.SEARCH_CLIENT_BUTTON}
          </Button>
        </div>

        {searchedClients ? (
          <div className="admin-results">
            {searchedClients.length === 0 ? (
              <p className="admin-results__empty">{MESSAGES.ADMIN.CLIENT_SEARCH_EMPTY}</p>
            ) : (
              <ul className="admin-results__list">
                {searchedClients.map((client) => (
                  <li key={client.id} className="admin-results__item">
                    <IconUser size={20} />
                    <div>
                      <strong>{client.name}</strong>
                      <p>{client.email}</p>
                    </div>
                    <Button variant="secondary" onClick={() => setSelectedClient(client)}>
                      {MESSAGES.EMPLOYEES.SELECT_BUTTON}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        {selectedClient && barbershopId && servicesQuery.data ? (
          <EmployeeForm
            barbershopId={barbershopId}
            client={selectedClient}
            services={servicesQuery.data}
            onSuccess={handleRegisterSuccess}
            onCancel={() => setSelectedClient(null)}
          />
        ) : null}
      </section>

      <section className="admin-section">
        <h2 className="admin-section__title">{MESSAGES.ADMIN.EMPLOYEES_BUTTON}</h2>
        {employees.length === 0 ? (
          <EmptyState
            message={MESSAGES.ADMIN.EMPTY_EMPLOYEES}
            action={
              <Button
                variant="secondary"
                onClick={() =>
                  document
                    .getElementById("admin-register")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                {MESSAGES.ADMIN.EMPTY_EMPLOYEES_ACTION}
              </Button>
            }
          />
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
                {employee.description ? (
                  <p className="employee-card__description">{employee.description}</p>
                ) : null}
                <Link to={buildRoute(ROUTES.ADMIN.EMPLOYEE_DETAIL, { employeeId: employee.id })}>
                  <Button variant="secondary">{MESSAGES.ADMIN.EMPLOYEE_DETAIL_BUTTON}</Button>
                </Link>
                <Button variant="secondary" onClick={() => setScheduleEmployee(employee)}>
                  <IconClock size={16} />
                  {MESSAGES.TIMESLOT.GENERATE_BUTTON}
                </Button>
              </article>
            ))}
          </div>
        )}
      </section>

      {scheduleEmployee && barbershopId ? (
        <section className="admin-section">
          <h2 className="admin-section__title">
            {MESSAGES.TIMESLOT.GENERATE_TITLE} · {scheduleEmployee.user.name}
          </h2>
          <TimeSlotForm
            barbershopId={barbershopId}
            employeeId={scheduleEmployee.id}
            onGenerated={() => void agendaQuery.refetch()}
          />

          <h3 className="admin-section__title">{MESSAGES.TIMESLOT.AGENDA_TITLE}</h3>
          {agenda.length === 0 ? (
            <EmptyState message={MESSAGES.TIMESLOT.NO_AGENDA} />
          ) : (
            <div className="schedule__days">
              {agenda.map((day) => (
                <div key={day.date} className="schedule__day">
                  <h4 className="schedule__day-title">{formatDate(day.date)}</h4>
                  <div className="schedule__slots">
                    {day.slots.map((slot) => (
                      <span key={slot.id} className="schedule__slot" aria-hidden="true">
                        {formatTime(slot.startTime)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </section>
  );
}
