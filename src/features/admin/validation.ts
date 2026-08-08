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
  serviceIds: z.array(z.string()).min(1, { message: MESSAGES.VALIDATION.SERVICE_REQUIRED }),
});

export type EmployeeFormValues = z.infer<typeof employeeSchema>;
