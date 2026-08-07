import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth/useAuth";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { interpolate } from "@/shared/lib/format";
import { Button, IconScissors } from "@/shared/ui";

export function ClientHomePage() {
  const { user } = useAuth();

  return (
    <section className="client-home">
      <div className="client-home__hero">
        <div className="client-home__icon" aria-hidden="true">
          <IconScissors size={56} />
        </div>
        <h1 className="client-home__title">
          {interpolate(MESSAGES.CLIENT.HERO_TITLE, { name: user?.name ?? "" })}
        </h1>
        <p className="client-home__subtitle">{MESSAGES.CLIENT.HERO_SUBTITLE}</p>
        <Link to={ROUTES.CLIENT.BARBERSHOPS}>
          <Button variant="primary">{MESSAGES.CLIENT.SEARCH_BARBERSHOP_BUTTON}</Button>
        </Link>
      </div>
    </section>
  );
}
