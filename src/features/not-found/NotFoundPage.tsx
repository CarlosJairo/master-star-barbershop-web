import { Link } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { Button, IconScissors } from "@/shared/ui";

export function NotFoundPage() {
  return (
    <main className="not-found">
      <div className="not-found__icon" aria-hidden="true">
        <IconScissors size={40} />
      </div>
      <h1 className="not-found__title">{MESSAGES.PAGE_NOT_FOUND}</h1>
      <p className="not-found__message">{MESSAGES.APP_TAGLINE}</p>
      <Link to={ROUTES.CLIENT.HOME}>
        <Button>{MESSAGES.PAGE_NOT_FOUND_ACTION}</Button>
      </Link>
    </main>
  );
}
