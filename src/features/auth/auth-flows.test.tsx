import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "@/app/layout/AppHeader";
import type { AuthContextValue } from "@/features/auth/auth-context";
import { useAuth } from "@/features/auth/useAuth";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { DEMO_ACCOUNT } from "@/shared/constants/demo";
import { MESSAGES } from "@/shared/constants/messages";
import { ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import type { User } from "@/shared/types/api";

vi.mock("@/features/auth/useAuth", () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

const clientUser: User = {
  id: "u1",
  name: "Cliente Demo",
  email: DEMO_ACCOUNT.email,
  phone: "555-0001",
  birthDate: null,
  avatar: null,
  roles: [ROLES.USER],
};

function mockAuth(overrides: Partial<AuthContextValue> = {}): void {
  mockedUseAuth.mockReturnValue({
    user: null,
    isInitializing: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    ...overrides,
  });
}

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra el botón de acceso demo", () => {
    mockAuth();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("button", { name: MESSAGES.AUTH.DEMO_BUTTON })).toBeInTheDocument();
  });

  it("inicia sesión con la cuenta demo al pulsar el botón", () => {
    const login = vi.fn().mockResolvedValue(clientUser);
    mockAuth({ login });
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: MESSAGES.AUTH.DEMO_BUTTON }));

    expect(login).toHaveBeenCalledWith({
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
    });
  });
});

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra los beneficios de marca y el enlace para iniciar sesión", () => {
    mockAuth();
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    for (const perk of MESSAGES.AUTH.REGISTER_PERKS) {
      expect(screen.getByText(perk)).toBeInTheDocument();
    }

    const loginLink = screen.getByRole("link", { name: MESSAGES.AUTH.LOGIN_LINK });
    expect(loginLink).toHaveAttribute("href", ROUTES.LOGIN);
  });

  it("muestra errores de validación debajo de cada campo al salir del foco", async () => {
    mockAuth();
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    const name = screen.getByLabelText(MESSAGES.AUTH.NAME_LABEL);
    fireEvent.change(name, { target: { value: "A" } });
    fireEvent.blur(name);

    const email = screen.getByLabelText(MESSAGES.AUTH.EMAIL_LABEL);
    fireEvent.change(email, { target: { value: "correo-invalido" } });
    fireEvent.blur(email);

    const password = screen.getByLabelText(MESSAGES.AUTH.PASSWORD_LABEL);
    fireEvent.change(password, { target: { value: "123" } });
    fireEvent.blur(password);

    expect(await screen.findByText(MESSAGES.VALIDATION.NAME_MIN)).toBeInTheDocument();
    expect(screen.getByText(MESSAGES.VALIDATION.EMAIL_INVALID)).toBeInTheDocument();
    expect(screen.getByText(MESSAGES.VALIDATION.PASSWORD_MIN)).toBeInTheDocument();
  });

  it("muestra el estado de loading en el botón mientras se registra", async () => {
    const register = vi.fn().mockReturnValue(new Promise<never>(() => {}));
    mockAuth({ register });
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(MESSAGES.AUTH.NAME_LABEL), {
      target: { value: "Juan Pérez" },
    });
    fireEvent.change(screen.getByLabelText(MESSAGES.AUTH.EMAIL_LABEL), {
      target: { value: "juan@ejemplo.com" },
    });
    fireEvent.change(screen.getByLabelText(MESSAGES.AUTH.PHONE_LABEL), {
      target: { value: "3001234567" },
    });
    fireEvent.change(screen.getByLabelText(MESSAGES.AUTH.PASSWORD_LABEL), {
      target: { value: "12345678" },
    });
    fireEvent.change(screen.getByLabelText(MESSAGES.AUTH.CONFIRM_PASSWORD_LABEL), {
      target: { value: "12345678" },
    });

    fireEvent.click(screen.getByRole("button", { name: MESSAGES.AUTH.REGISTER_BUTTON }));

    expect(
      await screen.findByRole("button", { name: MESSAGES.AUTH.REGISTER_BUTTON }),
    ).toBeDisabled();
    expect(register).toHaveBeenCalledWith({
      name: "Juan Pérez",
      email: "juan@ejemplo.com",
      password: "12345678",
      phone: "3001234567",
    });
  });
});

describe("AppHeader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra el nombre del usuario autenticado", () => {
    mockAuth({ user: clientUser });
    render(
      <MemoryRouter>
        <AppHeader />
      </MemoryRouter>,
    );

    expect(screen.getByText(clientUser.name)).toBeInTheDocument();
  });

  it("cierra sesión al pulsar el botón de logout", () => {
    const logout = vi.fn().mockResolvedValue(undefined);
    mockAuth({ user: clientUser, logout });
    render(
      <MemoryRouter>
        <AppHeader />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: MESSAGES.AUTH.LOGOUT_BUTTON }));

    expect(logout).toHaveBeenCalledTimes(1);
  });

  it("no renderiza nada si no hay usuario", () => {
    mockAuth({ user: null });
    render(
      <MemoryRouter>
        <AppHeader />
      </MemoryRouter>,
    );

    expect(screen.queryByRole("button", { name: MESSAGES.AUTH.LOGOUT_BUTTON })).toBeNull();
  });
});
