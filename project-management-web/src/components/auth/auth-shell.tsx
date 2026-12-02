import React from 'react';
import Link from 'next/link';

interface AuthShellProps {
  children: React.ReactNode;
}

/**
 * Shared branded shell for auth / marketing pages.
 * Uses theme tokens so light and dark modes stay consistent.
 */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-1/4 left-1/3 h-[300px] w-[300px] rounded-full bg-blue-500/5 blur-[100px]" />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        <Link href="/" className="mb-8 flex select-none items-center space-x-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xl font-bold text-primary-foreground shadow-lg shadow-primary/20">
            A
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">Aegis</span>
        </Link>
        {children}
      </div>
    </div>
  );
}

export default AuthShell;
