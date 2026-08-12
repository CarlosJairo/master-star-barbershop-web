import { describe, expect, it } from "vitest";
import { findCityMatch, normalizeCity } from "./cities";

describe("normalizeCity", () => {
  it("elimina acentos y pasa a minúsculas", () => {
    expect(normalizeCity("Bogotá")).toBe("bogota");
    expect(normalizeCity(" Medellín ")).toBe("medellin");
    expect(normalizeCity("CÚCUTA")).toBe("cucuta");
  });
});

describe("findCityMatch", () => {
  it("encuentra el nombre canónico insensible a acentos y cajas", () => {
    expect(findCityMatch("bogota")).toBe("Bogotá");
    expect(findCityMatch("BOGOTÁ")).toBe("Bogotá");
    expect(findCityMatch("  medellín ")).toBe("Medellín");
  });

  it("devuelve null si la ciudad no está en la lista", () => {
    expect(findCityMatch("Neverland")).toBeNull();
    expect(findCityMatch("")).toBeNull();
  });
});
