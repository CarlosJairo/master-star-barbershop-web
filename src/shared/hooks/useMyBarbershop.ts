import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/useAuth";
import { clientApi } from "@/features/client/api";
import { queryKeys } from "@/shared/lib/queryKeys";
import type { Barbershop } from "@/shared/types/api";

export function useMyBarbershop() {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.myBarbershop(user?.id ?? ""),
    queryFn: async (): Promise<Barbershop | null> => {
      const all = await clientApi.listBarbershops();
      return all.find((barbershop) => barbershop.ownerId === user?.id) ?? null;
    },
    enabled: user !== null,
  });
}
