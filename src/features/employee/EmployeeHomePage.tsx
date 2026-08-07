import { Link } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { IconCalendar, IconScissors } from "@/shared/ui";

export function EmployeeHomePage() {
  return (
    <section className="page">
      <div className="panel-hero">
        <div className="panel-hero__icon" aria-hidden="true">
          <IconScissors size={40} />
        </div>
        <h1 className="panel-hero__title">{MESSAGES.EMPLOYEE.HERO_TITLE}</h1>
        <p className="panel-hero__subtitle">{MESSAGES.EMPLOYEE.HERO_SUBTITLE}</p>
      </div>

      <div className="cards-grid">
        <Link to={ROUTES.EMPLOYEE.APPOINTMENTS} className="panel-card">
          <div className="panel-card__icon" aria-hidden="true">
            <IconCalendar size={32} />
          </div>
          <h2 className="panel-card__title">{MESSAGES.EMPLOYEE.RESERVATIONS_BUTTON}</h2>
        </Link>
      </div>
    </section>
  );
}
