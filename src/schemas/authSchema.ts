import { z } from 'zod';

const email = z
  .string()
  .trim()
  .min(1, 'Email is required.')
  .regex(/^\S+@\S+\.\S+$/, 'Enter a valid email address.');

// Login only checks that something was typed. The server decides if it is right.
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required.'),
});

// Register creates a new password, so the rules are stricter
export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Name must be at least 3 characters.')
      .max(30, 'Name can be 30 characters at most.'),
    email,
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .regex(/[A-Za-z]/, 'Use both letters and numbers.')
      .regex(/\d/, 'Use both letters and numbers.'),
    confirm: z.string().min(1, 'Please repeat the password.'),
  })
  .refine((v) => v.password === v.confirm, {
    message: 'Passwords do not match.',
    path: ['confirm'],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;