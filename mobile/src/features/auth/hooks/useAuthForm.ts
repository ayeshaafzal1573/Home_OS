import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema, forgotPasswordSchema, resetPasswordSchema } from '../validation';

export function useLoginForm() {
  return useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
}

export function useRegisterForm() {
  return useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });
}

export function useForgotPasswordForm() {
  return useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
}

export function useResetPasswordForm() {
  return useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
}
