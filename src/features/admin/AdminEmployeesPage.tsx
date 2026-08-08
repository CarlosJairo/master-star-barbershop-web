import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { clientApi } from "@/features/client/api";
import { usersApi } from "@/features/users/api";
import { MESSAGES } from "@/shared/constants/messages";
import { ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import { Alert, Button, EmptyState, ErrorState, IconUser, Input, Loader } from "@/shared/ui";
import { useMyBarbershop } from "./hooks";

const SEARCH_DEBOUNCE_MS = 350;
const SEARCH_MIN_CHARS = 3;

export function AdminEmployeesPage() {
  const location = useLocation();
  const myBarbershopQuery = useMyBarbershop();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const justRegistered = (location.state as { registered?: boolean } | null)?.registered === true;

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  const barbershopId = myBarbershopQuery.data?.id;

  const employeesQuery = useQuery({
    queryKey: queryKeys.barbershopEmployees(barbershopId ?? ""),
    queryFn: () => clientApi.listEmployees(barbershopId ?? ""),
    enabled: barbershopId !== undefined,
  });

  const searchQuery = useQuery({
    queryKey: queryKeys.users({ role: ROLES.USER, search: debouncedSearch }),
    queryFn: () => usersApi.list({ role: ROLES.USER, search: debouncedSearch }),
    enabled: debouncedSearch.length >= SEARCH_MIN_CHARS,
  });

  function handleSearchChange(value: string): void {
    setSearch(value);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    const trimmed = value.trim();
    if (trimmed.length < SEARCH_MIN_CHARS) {
      setDebouncedSearch("");
      return;
    }
    searchTimerRef.current = setTimeout(() => setDebouncedSearch(trimmed), SEARCH_DEBOUNCE_MS);
  }

  if (myBarbershopQuery.isLoading) return <Loader />;
  if (myBarbershopQuery.isError || !myBarbershopQuery.data) {
    return <ErrorState onRetry={() => void myBarbershopQuery.refetch()} />;
  }
  if (employeesQuery.isError) return <ErrorState onRetry={() => void employeesQuery.refetch()} />;

  const employees = employeesQuery.data ?? [];

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.ADMIN.EMPLOYEES_TITLE}</h1>

      {justRegistered ? (
        <Alert variant="success">{MESSAGES.ADMIN.REGISTER_EMPLOYEE_SUCCESS}</Alert>
      ) : null}

      <section className="admin-section" id="admin-register">
        <h2 className="admin-section__title">{MESSAGES.ADMIN.REGISTER_EMPLOYEE_BUTTON}</h2>

        <div className="admin-search">
          <Input
            label={MESSAGES.ADMIN.SEARCH_CLIENT_LABEL}
            name="clientSearch"
            placeholder={MESSAGES.ADMIN.SEARCH_CLIENT_PLACEHOLDER}
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
        </div>

        <div className="admin-results">
          {debouncedSearch.length < SEARCH_MIN_CHARS ? (
            search.trim().length > 0 ? (
              <p className="admin-results__empty">{MESSAGES.ADMIN.SEARCH_MIN_CHARS}</p>
            ) : null
          ) : searchQuery.isFetching ? (
            <Loader />
          ) : searchQuery.isError ? (
            <Alert variant="error">{getErrorMessage(searchQuery.error)}</Alert>
          ) : (searchQuery.data ?? []).length === 0 ? (
            <p className="admin-results__empty">{MESSAGES.ADMIN.CLIENT_SEARCH_EMPTY}</p>
          ) : (
            <ul className="admin-results__list">
              {(searchQuery.data ?? []).map((client) => (
                <li key={client.id} className="admin-results__item">
                  <IconUser size={20} />
                  <div>
                    <strong>{client.name}</strong>
                    <p>{client.email}</p>
                  </div>
                  <Link to={buildRoute(ROUTES.ADMIN.EMPLOYEE_REGISTER, { userId: client.id })}>
                    <Button variant="secondary">{MESSAGES.ADMIN.VIEW_BUTTON}</Button>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="admin-section">
        <h2 className="admin-section__title">{MESSAGES.ADMIN.EMPLOYEES_BUTTON}</h2>
        {employees.length === 0 ? (
          <EmptyState message={MESSAGES.ADMIN.EMPTY_EMPLOYEES} />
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
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
