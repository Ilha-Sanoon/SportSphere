import { z } from 'zod';

const requiredText = (label: string) =>
  z.string().refine((value) => value.trim().length > 0, {
    message: `${label} is required.`,
  });

export const loginSchema = z.object({
  username: requiredText('Username'),
  password: requiredText('Password'),
});

export const registrationSchema = z
  .object({
    firstName: requiredText('First name'),
    lastName: requiredText('Last name'),
    username: requiredText('Username'),
    email: requiredText('Email').pipe(
      z.string().email('Enter a valid email address.'),
    ),
    password: requiredText('Password').pipe(
      z.string().min(8, 'Password must be at least 8 characters.'),
    ),
    confirmPassword: requiredText('Confirm password'),
  })
  .superRefine((values, context) => {
    if (values.password !== values.confirmPassword) {
      context.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Passwords do not match.',
      });
    }
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegistrationFormValues = z.infer<typeof registrationSchema>;
