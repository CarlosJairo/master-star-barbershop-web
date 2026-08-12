import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { findCityMatch, normalizeCity } from "@/shared/lib/cities";
import { locateCity } from "@/shared/lib/geo";
import { buildRoute } from "@/shared/lib/routes";
import { queryKeys } from "@/shared/lib/queryKeys";
import {
  Alert,
  Button,
  EmptyState,
  ErrorState,
  IconClock,
  IconMapPin,
  IconScissors,
  Loader,
  Select,
} from "@/shared/ui";
import { clientApi } from "./api";

export function BarbershopsPage() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.barbershops,
    queryFn: () => clientApi.listBarbershops(),
  });

  const cityOptions = useMemo(() => {
    const cities = new Set(
      (data ?? []).map((barbershop) => barbershop.city.trim()).filter(Boolean),
    );
    return [...cities].map((value) => ({ value, label: value }));
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = search.trim().toLowerCase();
    return data.filter((barbershop) => {
      const matchesName = !term || barbershop.name.toLowerCase().includes(term);
      const matchesCity = !city || normalizeCity(barbershop.city) === normalizeCity(city);
      return matchesName && matchesCity;
    });
  }, [data, search, city]);

  async function handleLocate(): Promise<void> {
    setLocateError(null);
    setLocating(true);
    try {
      const locatedCity = await locateCity();
      const match = findCityMatch(locatedCity);
      setCity(match ?? locatedCity);
      setSearch("");
    } catch (err) {
      setLocateError(getErrorMessage(err));
    } finally {
      setLocating(false);
    }
  }

  if (isLoading) return <Loader />;
  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  const emptyMessage =
    search || city ? MESSAGES.BARBERSHOPS.NONE_MATCH_CITY : MESSAGES.BARBERSHOPS.NONE;

  return (
    <section className="page">
      <h1 className="page__title">{MESSAGES.BARBERSHOPS.TITLE}</h1>

      <div className="filters">
        <input
          className="page__search"
          type="search"
          placeholder={MESSAGES.BARBERSHOPS.SEARCH_PLACEHOLDER}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {cityOptions.length > 0 ? (
          <Select
            label=""
            aria-label={MESSAGES.BARBERSHOPS.CITY_FILTER_LABEL}
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder={MESSAGES.BARBERSHOPS.CITY_FILTER_ALL}
            options={cityOptions}
          />
        ) : null}
        <Button variant="secondary" onClick={() => void handleLocate()} loading={locating}>
          <IconMapPin size={16} />
          {MESSAGES.BARBERSHOPS.USE_MY_LOCATION}
        </Button>
      </div>
      {locateError ? <Alert variant="error">{locateError}</Alert> : null}

      {filtered.length === 0 ? (
        <EmptyState message={emptyMessage} />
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
                  <IconMapPin size={16} /> {barbershop.address}, {barbershop.city}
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
