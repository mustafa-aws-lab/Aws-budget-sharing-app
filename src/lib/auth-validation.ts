import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(254)
  .transform((email) => email.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Use a password with at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.")
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password must be 72 bytes or fewer.",
  });
