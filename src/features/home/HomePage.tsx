import { MESSAGES } from "@/shared/constants/messages";

export function HomePage() {
  return (
    <main className="home">
      <h1 className="home__title">{MESSAGES.APP_TITLE}</h1>
      <p className="home__subtitle">{MESSAGES.HOME_WELCOME}</p>
    </main>
  );
}
