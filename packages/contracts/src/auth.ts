import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());

export const passwordSchema = z.string().min(10, 'Use at least 10 characters.').max(128);

export const otpCodeSchema = z.string().regex(/^\d{6}$/, 'Enter the 6-digit code.');

/** Only these roles can be chosen at sign-up. Other roles are created by an admin or a script. */
export const selfRegisterRoleSchema = z.enum(['PATIENT', 'DOCTOR']);

export const registerRequestSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    fullName: z.string().trim().min(2).max(100),
    role: selfRegisterRoleSchema,
  })
  .refine((value) => value.password.toLowerCase() !== value.email, {
    path: ['password'],
    message: 'The password must not be your email address.',
  });

export const verifyEmailRequestSchema = z.object({
  email: emailSchema,
  code: otpCodeSchema,
});

export const resendOtpRequestSchema = z.object({ email: emailSchema });

export const loginRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type VerifyEmailRequest = z.infer<typeof verifyEmailRequestSchema>;
export type ResendOtpRequest = z.infer<typeof resendOtpRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export type UserRole = 'PATIENT' | 'DOCTOR' | 'CLINIC_ADMIN' | 'MODERATOR' | 'ADMIN';

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}
