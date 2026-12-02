import React from 'react';
import LoginForm from '@/features/auth/components/login-form';
import { AuthShell } from '@/components/auth/auth-shell';

export default function LoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}

export const metadata = {
  title: 'Sign In - Aegis',
};
