import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { AppProviders } from "./providers/AppProviders";
import { MESSAGES } from "@/shared/constants/messages";

describe("App", () => {
  it("renderiza el login en el arranque", async () => {
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      MESSAGES.AUTH.LOGIN_TITLE,
    );
  });
});
