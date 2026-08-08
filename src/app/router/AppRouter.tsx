import { BrowserRouter, Route, Routes } from "react-router-dom";
import { RootLayout } from "@/app/layout/RootLayout";
import { AdminBarbershopDetailPage } from "@/features/admin/AdminBarbershopDetailPage";
import { AdminBarbershopEditPage } from "@/features/admin/AdminBarbershopEditPage";
import { AdminBarbershopsPage } from "@/features/admin/AdminBarbershopsPage";
import { AdminClientDetailPage } from "@/features/admin/AdminClientDetailPage";
import { AdminEmployeeDetailPage } from "@/features/admin/AdminEmployeeDetailPage";
import { AdminEmployeesPage } from "@/features/admin/AdminEmployeesPage";
import { AdminEmployeeRegisterPage } from "@/features/admin/AdminEmployeeRegisterPage";
import { AdminHomePage } from "@/features/admin/AdminHomePage";
import { AdminReservationsPage } from "@/features/admin/AdminReservationsPage";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { AppointmentsPage } from "@/features/client/AppointmentsPage";
import { BarbershopEmployeesPage } from "@/features/client/BarbershopEmployeesPage";
import { BarbershopsPage } from "@/features/client/BarbershopsPage";
import { ClientHomePage } from "@/features/client/ClientHomePage";
import { EmployeeSchedulePage } from "@/features/client/EmployeeSchedulePage";
import { ProfilePage } from "@/features/client/ProfilePage";
import { EmployeeAppointmentsPage } from "@/features/employee/EmployeeAppointmentsPage";
import { EmployeeHomePage } from "@/features/employee/EmployeeHomePage";
import { NotFoundPage } from "@/features/not-found/NotFoundPage";
import { ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import type { Role } from "@/shared/types/api";
import { GuestRoute } from "./GuestRoute";
import { ProtectedRoute } from "./ProtectedRoute";

const ALL_ROLES: Role[] = [ROLES.USER, ROLES.ADMIN, ROLES.EMPLOYEE];

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={ALL_ROLES} />}>
          <Route element={<RootLayout />}>
            <Route path={ROUTES.CLIENT.HOME} element={<ClientHomePage />} />
            <Route path={ROUTES.CLIENT.BARBERSHOPS} element={<BarbershopsPage />} />
            <Route
              path={ROUTES.CLIENT.BARBERSHOP_EMPLOYEES}
              element={<BarbershopEmployeesPage />}
            />
            <Route path={ROUTES.CLIENT.EMPLOYEE_SCHEDULE} element={<EmployeeSchedulePage />} />
            <Route path={ROUTES.CLIENT.APPOINTMENTS} element={<AppointmentsPage />} />
            <Route path={ROUTES.CLIENT.PROFILE} element={<ProfilePage />} />

            <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
              <Route path={ROUTES.ADMIN.HOME} element={<AdminHomePage />} />
              <Route path={ROUTES.ADMIN.RESERVATIONS} element={<AdminReservationsPage />} />
              <Route path={ROUTES.ADMIN.EMPLOYEES} element={<AdminEmployeesPage />} />
              <Route
                path={ROUTES.ADMIN.EMPLOYEE_REGISTER}
                element={<AdminEmployeeRegisterPage />}
              />
              <Route path={ROUTES.ADMIN.EMPLOYEE_DETAIL} element={<AdminEmployeeDetailPage />} />
              <Route path={ROUTES.ADMIN.CLIENT_DETAIL} element={<AdminClientDetailPage />} />
              <Route path={ROUTES.ADMIN.BARBERSHOP} element={<AdminBarbershopsPage />} />
              <Route
                path={ROUTES.ADMIN.BARBERSHOP_DETAIL}
                element={<AdminBarbershopDetailPage />}
              />
              <Route path={ROUTES.ADMIN.BARBERSHOP_EDIT} element={<AdminBarbershopEditPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={[ROLES.EMPLOYEE]} />}>
              <Route path={ROUTES.EMPLOYEE.HOME} element={<EmployeeHomePage />} />
              <Route path={ROUTES.EMPLOYEE.APPOINTMENTS} element={<EmployeeAppointmentsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
