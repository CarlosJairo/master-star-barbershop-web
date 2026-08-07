import { z } from "zod";
import { MESSAGES } from "@/shared/constants/messages";

export const employeeSchema = z.object({
  specialty: z
    .string()
    .trim()
    .min(1, { message: MESSAGES.VALIDATION.FIELD_REQUIRED })
    .min(2, { message: MESSAGES.VALIDATION.MIN_2 }),
  description: z.string().trim(),
  hireDate: z.union([
    z.iso.date({ message: MESSAGES.VALIDATION.HIRE_DATE_INVALID }),
    z.literal(""),
  ]),
  nationalId: z
    .string()
    .trim()
    .min(1, { message: MESSAGES.VALIDATION.NATIONAL_ID_REQUIRED })
    .min(3, { message: MESSAGES.VALIDATION.MIN_2 }),
  emergencyContact: z.string().trim(),
  baseSalary: z
    .string()
    .trim()
    .min(1, { message: MESSAGES.VALIDATION.SALARY_INVALID })
    .refine((value) => !Number.isNaN(Number(value)) && Number(value) >= 0, {
      message: MESSAGES.VALIDATION.SALARY_INVALID,
    }),
  address: z.string().trim(),
  serviceIds: z.array(z.string()).min(1, { message: MESSAGES.VALIDATION.SERVICE_REQUIRED }),
});

export type EmployeeFormValues = z.infer<typeof employeeSchema>;

export const timeSlotSchema = z
  .object({
    weekdays: z.array(z.number().int().min(0).max(6)).min(1, {
      message: MESSAGES.TIMESLOT.DAYS_REQUIRED,
    }),
    startTime: z.string().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}$/),
    slotDurationMinutes: z.enum(["15", "30", "45", "60"]),
    fromDate: z.union([
      z.iso.date({ message: MESSAGES.VALIDATION.HIRE_DATE_INVALID }),
      z.literal(""),
    ]),
    toDate: z.union([
      z.iso.date({ message: MESSAGES.VALIDATION.HIRE_DATE_INVALID }),
      z.literal(""),
    ]),
  })
  .refine((data) => data.endTime > data.startTime, {
    path: ["endTime"],
    message: MESSAGES.TIMESLOT.END_AFTER_START,
  })
  .refine((data) => !data.fromDate || !data.toDate || data.toDate >= data.fromDate, {
    path: ["toDate"],
    message: MESSAGES.TIMESLOT.DATE_RANGE_INVALID,
  });

export type TimeSlotFormValues = z.infer<typeof timeSlotSchema>;
