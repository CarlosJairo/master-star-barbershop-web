import { MESSAGES } from "@/shared/constants/messages";

interface NominatimAddress {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  state?: string;
}

interface NominatimResponse {
  address?: NominatimAddress;
}

function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error(MESSAGES.VALIDATION.CITY_LOCATE_UNSUPPORTED));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, (positionError) => {
      const message =
        positionError.code === positionError.PERMISSION_DENIED
          ? MESSAGES.VALIDATION.CITY_LOCATE_DENIED
          : MESSAGES.VALIDATION.CITY_LOCATE_ERROR;
      reject(new Error(message));
    });
  });
}

export async function locateCity(): Promise<string> {
  const position = await getCurrentPosition();
  const { latitude, longitude } = position.coords;
  const url =
    "https://nominatim.openstreetmap.org/reverse?" +
    `format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=es`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(MESSAGES.VALIDATION.CITY_LOCATE_ERROR);
  }
  const data = (await response.json()) as NominatimResponse;
  const address = data.address;
  const city = address?.city ?? address?.town ?? address?.village ?? address?.municipality;
  if (!city) {
    throw new Error(MESSAGES.VALIDATION.CITY_LOCATE_ERROR);
  }
  return city;
}
