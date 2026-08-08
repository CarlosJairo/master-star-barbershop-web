import { Link } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import {
  Button,
  EmptyState,
  IconBriefcase,
  IconCalendar,
  IconScissors,
  IconUser,
  Loader,
} from "@/shared/ui";
import { useBarbershopStats, useMyBarbershop } from "./hooks";

export function AdminHomePage() {
  const myBarbershopQuery = useMyBarbershop();
  const barbershopId = myBarbershopQuery.data?.id;
  const statsQuery = useBarbershopStats(barbershopId);

  if (myBarbershopQuery.isLoading) return <Loader />;

  if (!myBarbershopQuery.data) {
    return (
      <section className="page">
        <h1 className="page__title">{MESSAGES.ADMIN.HERO_TITLE}</h1>
        <EmptyState
          message={MESSAGES.ADMIN.NO_BARBERSHOP}
          action={
            <Link to={ROUTES.CLIENT.PROFILE}>
              <Button>{MESSAGES.PROFILE.REGISTER_BARBERSHOP}</Button>
            </Link>
          }
        />
      </section>
    );
  }

  const stats = statsQuery.data;

  return (
    <section className="page">
      <div className="panel-hero">
        <div className="panel-hero__icon" aria-hidden="true">
          <IconBriefcase size={40} />
        </div>
        <h1 className="panel-hero__title">{MESSAGES.ADMIN.HERO_TITLE}</h1>
        <p className="panel-hero__subtitle">{MESSAGES.ADMIN.HERO_SUBTITLE}</p>
      </div>

      {stats ? (
        <section className="admin-section" aria-label={MESSAGES.ADMIN.STATS_TITLE}>
          <h2 className="admin-section__title">{MESSAGES.ADMIN.STATS_TITLE}</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-card__value">{stats.completed}</span>
              <span className="stat-card__label">{MESSAGES.ADMIN.STATS_COMPLETED}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__value">{stats.pending}</span>
              <span className="stat-card__label">{MESSAGES.ADMIN.STATS_PENDING}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__value">{stats.cancelled}</span>
              <span className="stat-card__label">{MESSAGES.ADMIN.STATS_CANCELLED}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__value">{stats.total}</span>
              <span className="stat-card__label">{MESSAGES.ADMIN.STATS_TOTAL}</span>
            </div>
          </div>
          <Link to={ROUTES.ADMIN.RESERVATIONS}>
            <Button variant="secondary">
              <IconScissors size={16} />
              {MESSAGES.ADMIN.RESERVATIONS_BUTTON}
            </Button>
          </Link>
        </section>
      ) : null}

      <div className="cards-grid">
        <Link to={ROUTES.ADMIN.RESERVATIONS} className="panel-card">
          <div className="panel-card__icon" aria-hidden="true">
            <IconCalendar size={32} />
          </div>
          <h2 className="panel-card__title">{MESSAGES.ADMIN.RESERVATIONS_BUTTON}</h2>
        </Link>
        <Link to={ROUTES.ADMIN.EMPLOYEES} className="panel-card">
          <div className="panel-card__icon" aria-hidden="true">
            <IconUser size={32} />
          </div>
          <h2 className="panel-card__title">{MESSAGES.ADMIN.EMPLOYEES_BUTTON}</h2>
        </Link>
        <Link to={ROUTES.ADMIN.BARBERSHOP} className="panel-card">
          <div className="panel-card__icon" aria-hidden="true">
            <IconBriefcase size={32} />
          </div>
          <h2 className="panel-card__title">{MESSAGES.ADMIN.BARBERSHOP_MANAGE}</h2>
        </Link>
      </div>
    </section>
  );
}
