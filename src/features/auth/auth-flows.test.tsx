import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "@/app/layout/AppHeader";
import type { AuthContextValue } from "@/features/auth/auth-context";
import { useAuth } from "@/features/auth/useAuth";
import { LoginPage } from "@/features/auth/LoginPage";
import { DEMO_ACCOUNT } from "@/shared/constants/demo";
import { MESSAGES } from "@/shared/constants/messages";
import { ROLES } from "@/shared/constants/roles";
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
