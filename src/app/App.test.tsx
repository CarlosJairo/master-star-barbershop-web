import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { AppProviders } from "./providers/AppProviders";
import { MESSAGES } from "@/shared/constants/messages";

describe("App", () => {
  it("renderiza el título de la aplicación en la página de inicio", () => {
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(MESSAGES.APP_TITLE);
  });
});
