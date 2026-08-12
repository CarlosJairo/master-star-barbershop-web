import { useCallback, useState } from "react";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { locateCity } from "@/shared/lib/geo";

export function useLocateCity() {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(async (): Promise<string | null> => {
    setError(null);
    setLocating(true);
    try {
      return await locateCity();
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLocating(false);
    }
  }, []);

  return { locating, error, locate };
}
