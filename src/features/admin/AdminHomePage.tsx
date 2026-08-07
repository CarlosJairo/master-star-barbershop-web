import { Link } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { Button, EmptyState, IconBriefcase, IconCalendar, IconUser, Loader } from "@/shared/ui";
import { useMyBarbershop } from "./hooks";

export function AdminHomePage() {
  const myBarbershopQuery = useMyBarbershop();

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

  return (
    <section className="page">
      <div className="panel-hero">
        <div className="panel-hero__icon" aria-hidden="true">
          <IconBriefcase size={40} />
        </div>
        <h1 className="panel-hero__title">{MESSAGES.ADMIN.HERO_TITLE}</h1>
        <p className="panel-hero__subtitle">{MESSAGES.ADMIN.HERO_SUBTITLE}</p>
      </div>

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
      </div>
    </section>
  );
}
