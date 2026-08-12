import { COLOMBIAN_CITIES } from "@/shared/constants/cities";

export function normalizeCity(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function findCityMatch(
  value: string,
  cities: readonly string[] = COLOMBIAN_CITIES,
): string | null {
  const normalized = normalizeCity(value);
  if (!normalized) return null;
  return cities.find((city) => normalizeCity(city) === normalized) ?? null;
}
