import { MemoryRouter, Route, Routes } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthContextValue } from "@/features/auth/auth-context";
import { useAuth } from "@/features/auth/useAuth";
import { ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import type { User } from "@/shared/types/api";
import { GuestRoute } from "./GuestRoute";
import { ProtectedRoute } from "./ProtectedRoute";

vi.mock("@/features/auth/useAuth", () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

const clientUser: User = {
  id: "u1",
  name: "Cliente",
  email: "client@test.com",
  phone: "555-0001",
  birthDate: null,
  avatar: null,
  roles: [ROLES.USER],
};

const adminUser: User = {
  ...clientUser,
  id: "u2",
  name: "Admin",
  roles: [ROLES.ADMIN],
};

function mockAuth(overrides: Partial<AuthContextValue>): void {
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

function renderRoutes(initialEntry: string): void {
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path={ROUTES.LOGIN} element={<div>pantalla-login</div>} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path={ROUTES.CLIENT.HOME} element={<div>pantalla-cliente</div>} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route path={ROUTES.ADMIN.HOME} element={<div>pantalla-admin</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("GuestRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirige al home del usuario si ya está autenticado", () => {
    mockAuth({ user: clientUser });
    renderRoutes(ROUTES.LOGIN);

    expect(screen.getByText("pantalla-cliente")).toBeInTheDocument();
    expect(screen.queryByText("pantalla-login")).not.toBeInTheDocument();
  });

  it("muestra el login para visitantes sin sesión", () => {
    mockAuth({ user: null });
    renderRoutes(ROUTES.LOGIN);

    expect(screen.getByText("pantalla-login")).toBeInTheDocument();
  });
});

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirige a login si no hay sesión", () => {
    mockAuth({ user: null });
    renderRoutes(ROUTES.CLIENT.HOME);

    expect(screen.getByText("pantalla-login")).toBeInTheDocument();
  });

  it("deja pasar a un usuario con el rol permitido", () => {
    mockAuth({ user: adminUser });
    renderRoutes(ROUTES.ADMIN.HOME);

    expect(screen.getByText("pantalla-admin")).toBeInTheDocument();
  });

  it("redirige al home por defecto cuando el rol no está permitido", () => {
    mockAuth({ user: clientUser });
    renderRoutes(ROUTES.ADMIN.HOME);

    expect(screen.getByText("pantalla-cliente")).toBeInTheDocument();
    expect(screen.queryByText("pantalla-admin")).not.toBeInTheDocument();
  });
});
