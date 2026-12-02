import React, { Suspense } from 'react';
import LoginForm from '@/features/auth/components/login-form';
import { AuthShell } from '@/components/auth/auth-shell';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <div className="flex w-full justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}

export const metadata = {
  title: 'Sign In - Aegis',
};
