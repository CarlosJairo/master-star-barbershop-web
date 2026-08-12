import { z } from "zod";
import { MESSAGES } from "@/shared/constants/messages";
import { findCityMatch } from "@/shared/lib/cities";
import { isImageDataUrl } from "@/shared/lib/images";

const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const scheduleDaySchema = z
  .object({
    day: z.number().int().min(0).max(6),
    open: z.string().regex(TIME_24H_REGEX, { message: MESSAGES.VALIDATION.SCHEDULE_TIME_INVALID }),
    close: z.string().regex(TIME_24H_REGEX, { message: MESSAGES.VALIDATION.SCHEDULE_TIME_INVALID }),
  })
  .refine((data) => data.close > data.open, {
    message: MESSAGES.VALIDATION.SCHEDULE_END_AFTER_START,
    path: ["close"],
  });

export const barbershopScheduleSchema = z
  .array(scheduleDaySchema)
  .min(1, { message: MESSAGES.VALIDATION.SCHEDULE_REQUIRED })
  .refine((days) => new Set(days.map((day) => day.day)).size === days.length, {
    message: MESSAGES.VALIDATION.SCHEDULE_DUPLICATED_DAY,
  });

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
    .min(2, { message: MESSAGES.VALIDATION.MIN_2 })
    .refine((value) => findCityMatch(value) !== null, {
      message: MESSAGES.VALIDATION.CITY_INVALID,
    }),
  schedule: barbershopScheduleSchema,
  profilePhoto: z
    .string()
    .refine(isImageDataUrl, { message: MESSAGES.VALIDATION.IMAGE_INVALID_TYPE }),
});

export type BarbershopFormValues = z.infer<typeof barbershopSchema>;
