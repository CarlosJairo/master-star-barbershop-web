import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import { App } from "./app/App";
import { AppProviders } from "./app/providers/AppProviders";
import "@/shared/styles/global.css";
import "@/shared/styles/tokens.css";
import "@/shared/styles/app.css";
import "@/shared/ui/ui.css";
import "@/app/layout/layout.css";
import "@/features/auth/auth.css";
import "@/features/appointments/appointments.css";
import "@/features/admin/admin.css";
import "@/features/client/client.css";
import "@/features/not-found/not-found.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>,
);
