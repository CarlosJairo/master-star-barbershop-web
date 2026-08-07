import { Outlet } from "react-router-dom";
import { AppHeader } from "./AppHeader";

export function RootLayout() {
  return (
    <div className="app-shell">
      <AppHeader />
      <main className="app-shell__content">
        <Outlet />
      </main>
    </div>
  );
}
