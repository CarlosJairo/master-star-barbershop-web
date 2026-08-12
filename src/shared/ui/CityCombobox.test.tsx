import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MESSAGES } from "@/shared/constants/messages";
import { CityCombobox } from "./CityCombobox";

function setup(value = "") {
  const onChange = vi.fn();
  render(
    <CityCombobox
      label={MESSAGES.BARBERSHOP_FORM.CITY_LABEL}
      value={value}
      onChange={onChange}
      placeholder={MESSAGES.BARBERSHOP_FORM.CITY_PLACEHOLDER}
    />,
  );
  return { onChange };
}

describe("CityCombobox", () => {
  it("filtra las opciones mientras se escribe (insensible a acentos)", () => {
    setup();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "bog" } });

    expect(screen.getByRole("option", { name: "Bogotá" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Medellín" })).toBeNull();
  });

  it("emite el nombre canónico al seleccionar una opción", () => {
    const { onChange } = setup();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "bog" } });
    fireEvent.click(screen.getByRole("option", { name: "Bogotá" }));

    expect(onChange).toHaveBeenCalledWith("Bogotá");
    expect((input as HTMLInputElement).value).toBe("Bogotá");
  });

  it("muestra sin coincidencias cuando no hay resultados", () => {
    setup();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "zzzz" } });

    expect(screen.getByText(MESSAGES.VALIDATION.CITY_NO_MATCH)).toBeInTheDocument();
  });

  it("ajusta el valor canónico al salir del foco si coincide exactamente", () => {
    const { onChange } = setup();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "bogotá" } });
    fireEvent.blur(input);

    expect(onChange).toHaveBeenCalledWith("Bogotá");
  });

  it("no emite cambios al salir del foco sin coincidencia exacta", () => {
    const { onChange } = setup();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "bog" } });
    fireEvent.blur(input);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("emite un valor vacío al salir del foco con el campo limpio", () => {
    const { onChange } = setup();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Bogotá" } });
    fireEvent.blur(input);
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);

    expect(onChange).toHaveBeenLastCalledWith("");
  });

  it("selecciona con Enter la opción activa", () => {
    const { onChange } = setup();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "bog" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onChange).toHaveBeenCalledWith("Bogotá");
  });
});
