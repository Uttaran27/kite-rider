import { z } from 'zod';

/** Riders log in with the email and password they signed up with. */
export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Enter your email')
    .refine((value) => z.email().safeParse(value).success, 'Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
