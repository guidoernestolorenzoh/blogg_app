import { z } from "zod";

export const changePasswordSchema = z
  .object({
    password: z.string().trim(),
    newPassword: z
      .string()
      .trim()
      .min(6, "La contraseña debe tener al menos 6 caracteres"),
    confirmPassword: z.string().trim(),
  })
  .refine((datos) => datos.newPassword === datos.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });