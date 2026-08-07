import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { MESSAGES } from "@/shared/constants/messages";
import { getErrorMessage } from "@/shared/lib/apiClient";
import type { PaymentMethod } from "@/shared/types/api";
import { appointmentApi } from "./api";

async function invalidateAppointments(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["appointments"] }),
    queryClient.invalidateQueries({ queryKey: ["barbershop-appointments"] }),
  ]);
}

export function usePayAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, method }: { appointmentId: string; method: PaymentMethod }) =>
      appointmentApi.pay(appointmentId, method),
    onSuccess: () => {
      void invalidateAppointments(queryClient);
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (appointmentId: string) => appointmentApi.cancel(appointmentId),
    onSuccess: () => {
      void invalidateAppointments(queryClient);
    },
  });
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (appointmentId: string) => appointmentApi.complete(appointmentId),
    onSuccess: () => {
      void invalidateAppointments(queryClient);
    },
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof appointmentApi.create>[0]) =>
      appointmentApi.create(input),
    onSuccess: () => {
      void invalidateAppointments(queryClient);
      void queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}

export function describeMutationError(error: unknown): string {
  return getErrorMessage(error) ?? MESSAGES.GENERIC_ERROR;
}
