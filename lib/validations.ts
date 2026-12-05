import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Please enter your email.").email("Please enter a valid email."),
  password: z.string().min(1, "Please enter your password."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters.").max(50, "Name is too long."),
  email: z.string().trim().min(1, "Please enter your email.").email("Please enter a valid email."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(100, "Password is too long."),
});
