import React from 'react';
import RegisterForm from '@/features/auth/components/register-form';
import { AuthShell } from '@/components/auth/auth-shell';

export default function RegisterPage() {
  return (
    <AuthShell>
      <RegisterForm />
    </AuthShell>
  );
}

export const metadata = {
  title: 'Create Account - Aegis',
};
