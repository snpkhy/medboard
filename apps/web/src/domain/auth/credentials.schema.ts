import { z } from 'zod';

export const signInCredentialsSchema = z.object({
  email: z.string().min(1, 'Email address is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
});

export type SignInCredentials = z.infer<typeof signInCredentialsSchema>;

export const signUpRoles = ['DOCTOR', 'EMPLOYER'] as const;
export type SignUpRole = (typeof signUpRoles)[number];

export const signUpCredentialsSchema = z.object({
  role: z.enum(signUpRoles),
  fullName: z.string().trim().min(2, 'Please enter your name'),
  detail: z.string().trim().max(120, 'Keep it under 120 characters').optional(),
  email: z.string().min(1, 'Email address is required').email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  agree: z.boolean().refine((value) => value, 'Please accept the Terms and Privacy Policy'),
});

export type SignUpCredentials = z.infer<typeof signUpCredentialsSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email address is required').email('Invalid email address'),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
