import type { FormEvent } from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DEMO_ACCOUNT } from "@/shared/constants/demo";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { getDefaultRouteForUser } from "@/shared/lib/auth";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input } from "@/shared/ui";
import { useAuth } from "./useAuth";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(nextEmail: string, nextPassword: string): Promise<void> {
    setError(null);
    setLoading(true);
    try {
      const loggedUser = await login({ email: nextEmail, password: nextPassword });
      void navigate(getDefaultRouteForUser(loggedUser), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void handleLogin(email, password);
  }

  function handleDemoLogin(): void {
    void handleLogin(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-card__brand">
          <img src="/logo.png" alt={MESSAGES.APP_TITLE} className="auth-card__logo" />
          <h1 className="auth-card__title">{MESSAGES.APP_TITLE}</h1>
          <p className="auth-card__subtitle">{MESSAGES.AUTH.LOGIN_SUBTITLE}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error ? <Alert variant="error">{error}</Alert> : null}
          <Input
            label={MESSAGES.AUTH.EMAIL_LABEL}
            name="email"
            type="email"
            placeholder={MESSAGES.AUTH.EMAIL_PLACEHOLDER}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label={MESSAGES.AUTH.PASSWORD_LABEL}
            name="password"
            type="password"
            placeholder={MESSAGES.AUTH.PASSWORD_PLACEHOLDER}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="current-password"
          />
          <Button type="submit" fullWidth loading={loading}>
            {MESSAGES.AUTH.LOGIN_BUTTON}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            disabled={loading}
            onClick={handleDemoLogin}
          >
            {MESSAGES.AUTH.DEMO_BUTTON}
          </Button>
          <p className="auth-card__hint">{MESSAGES.AUTH.DEMO_HINT}</p>
        </form>

        <p className="auth-card__footer">
          {MESSAGES.AUTH.NO_ACCOUNT}{" "}
          <Link to={ROUTES.REGISTER} className="auth-card__link">
            {MESSAGES.AUTH.REGISTER_LINK}
          </Link>
        </p>
      </div>
    </main>
  );
}
