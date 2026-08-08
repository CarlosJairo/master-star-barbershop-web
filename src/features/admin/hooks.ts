import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientApi } from "@/features/client/api";
import { useAuth } from "@/features/auth/useAuth";
import { usersApi } from "@/features/users/api";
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

export function useBarbershopStats(barbershopId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.barbershopStats(barbershopId ?? ""),
    queryFn: () => clientApi.getBarbershopStats(barbershopId ?? ""),
    enabled: barbershopId !== undefined,
  });
}

export function useBarbershop(barbershopId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.barbershop(barbershopId ?? ""),
    queryFn: () => clientApi.getBarbershop(barbershopId ?? ""),
    enabled: barbershopId !== undefined,
  });
}

export function useEmployee(employeeId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.employee(employeeId ?? ""),
    queryFn: () => clientApi.getEmployee(employeeId ?? ""),
    enabled: employeeId !== undefined,
  });
}

export function useUser(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.user(userId ?? ""),
    queryFn: () => usersApi.get(userId ?? ""),
    enabled: userId !== undefined,
  });
}

export function useDeleteBarbershop() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (barbershopId: string) => clientApi.deleteBarbershop(barbershopId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["barbershops"] });
      void queryClient.invalidateQueries({ queryKey: ["my-barbershop"] });
    },
  });
}
