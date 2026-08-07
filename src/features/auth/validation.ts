import { z } from "zod";
import { MESSAGES } from "@/shared/constants/messages";

export const loginSchema = z.object({
  email: z.email({ message: MESSAGES.VALIDATION.EMAIL_INVALID }),
  password: z.string().min(1, { message: MESSAGES.VALIDATION.PASSWORD_REQUIRED }),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { message: MESSAGES.VALIDATION.NAME_REQUIRED })
      .min(2, { message: MESSAGES.VALIDATION.NAME_MIN }),
    email: z.email({ message: MESSAGES.VALIDATION.EMAIL_INVALID }),
    phone: z
      .string()
      .trim()
      .min(1, { message: MESSAGES.VALIDATION.PHONE_REQUIRED })
      .min(6, { message: MESSAGES.VALIDATION.PHONE_INVALID }),
    birthDate: z.union([
      z.iso.date({ message: MESSAGES.VALIDATION.BIRTH_DATE_INVALID }),
      z.literal(""),
    ]),
    password: z.string().min(8, { message: MESSAGES.VALIDATION.PASSWORD_MIN }),
    confirmPassword: z.string().min(1, { message: MESSAGES.VALIDATION.PASSWORD_REQUIRED }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: MESSAGES.AUTH.PASSWORD_MISMATCH,
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
