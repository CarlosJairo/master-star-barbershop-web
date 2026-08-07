import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import {
  Button,
  EmptyState,
  ErrorState,
  IconClock,
  IconMapPin,
  IconScissors,
  Loader,
} from "@/shared/ui";
import { clientApi } from "./api";

export function BarbershopsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.barbershops,
    queryFn: () => clientApi.listBarbershops(),
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = search.trim().toLowerCase();
    if (!term) return data;
    return data.filter((barbershop) => barbershop.name.toLowerCase().includes(term));
  }, [data, search]);

  if (isLoading) return <Loader />;
  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.BARBERSHOPS.TITLE}</h1>

      <input
        className="page__search"
        type="search"
        placeholder={MESSAGES.BARBERSHOPS.SEARCH_PLACEHOLDER}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {filtered.length === 0 ? (
        <EmptyState
          message={search ? MESSAGES.BARBERSHOPS.NONE_MATCH : MESSAGES.BARBERSHOPS.NONE}
        />
      ) : (
        <div className="cards-grid">
          {filtered.map((barbershop) => (
            <article key={barbershop.id} className="barbershop-card">
              {barbershop.profilePhoto ? (
                <img
                  src={barbershop.profilePhoto}
                  alt={barbershop.name}
                  className="barbershop-card__photo"
                />
              ) : (
                <div className="barbershop-card__photo barbershop-card__photo--placeholder">
                  <IconScissors size={40} />
                </div>
              )}
              <div className="barbershop-card__body">
                <h2 className="barbershop-card__name">{barbershop.name}</h2>
                <p className="barbershop-card__line">
                  <IconMapPin size={16} /> {barbershop.address}
                </p>
                <p className="barbershop-card__line">
                  <IconClock size={16} /> {MESSAGES.BARBERSHOPS.SCHEDULE_WEEK}:{" "}
                  {barbershop.weekSchedule}
                </p>
                <p className="barbershop-card__line">
                  <IconClock size={16} /> {MESSAGES.BARBERSHOPS.SCHEDULE_WEEKEND}:{" "}
                  {barbershop.weekendSchedule}
                </p>
                <Link
                  to={buildRoute(ROUTES.CLIENT.BARBERSHOP_EMPLOYEES, {
                    barbershopId: barbershop.id,
                  })}
                >
                  <Button>{MESSAGES.BARBERSHOPS.VIEW_EMPLOYEES}</Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
