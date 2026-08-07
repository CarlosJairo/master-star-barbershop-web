import { z } from "zod";
import { MESSAGES } from "@/shared/constants/messages";

export const barbershopSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: MESSAGES.VALIDATION.FIELD_REQUIRED })
    .min(2, { message: MESSAGES.VALIDATION.MIN_2 }),
  address: z
    .string()
    .trim()
    .min(1, { message: MESSAGES.VALIDATION.FIELD_REQUIRED })
    .min(2, { message: MESSAGES.VALIDATION.MIN_2 }),
  city: z
    .string()
    .trim()
    .min(1, { message: MESSAGES.VALIDATION.FIELD_REQUIRED })
    .min(2, { message: MESSAGES.VALIDATION.MIN_2 }),
  weekSchedule: z
    .string()
    .trim()
    .min(1, { message: MESSAGES.VALIDATION.FIELD_REQUIRED })
    .min(2, { message: MESSAGES.VALIDATION.MIN_2 }),
  weekendSchedule: z
    .string()
    .trim()
    .min(1, { message: MESSAGES.VALIDATION.FIELD_REQUIRED })
    .min(2, { message: MESSAGES.VALIDATION.MIN_2 }),
  profilePhoto: z.union([z.url({ message: MESSAGES.VALIDATION.URL_INVALID }), z.literal("")]),
});

export type BarbershopFormValues = z.infer<typeof barbershopSchema>;
