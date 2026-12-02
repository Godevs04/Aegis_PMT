'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { apiClient } from '@/services/api-client';
import { Loader2 } from 'lucide-react';
import type { User } from '@/types';

/** Shared across SSR + client first paint — do not diverge these classes. */
const SESSION_SHELL =
  'flex min-h-screen items-center justify-center bg-background text-foreground';

const SESSION_KEY = 'aegis-session';

type CachedSession = {
  accessToken: string;
  user: User;
};

function readCachedSession(): CachedSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSession;
    if (!parsed?.accessToken || !parsed?.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedSession(user: User, accessToken: string) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user, accessToken }));
  } catch {
    // Ignore quota / private mode failures
  }
}

function clearCachedSession() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // no-op
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setAuth, clearAuth } = useAuthStore();
  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const initializeSession = async () => {
      // Soft restore so hard navigations skip the full-screen loader flash
      const cached = readCachedSession();
      if (cached && !cancelled) {
        setAuth(cached.user, cached.accessToken);
        setBootstrapped(true);
      }

      try {
        const refreshResponse = await apiClient.post('/auth/refresh');
        const { accessToken } = refreshResponse.data.data;
        useAuthStore.setState({ accessToken });

        const userResponse = await apiClient.get('/users/me');
        if (!cancelled) {
          const user = userResponse.data.data as User;
          setAuth(user, accessToken);
          writeCachedSession(user, accessToken);
        }
      } catch {
        if (!cancelled) {
          clearCachedSession();
          clearAuth();
        }
      } finally {
        if (!cancelled) setBootstrapped(true);
      }
    };

    void initializeSession();
    return () => {
      cancelled = true;
    };
  }, [setAuth, clearAuth]);

  // Keep session cache in sync with store updates (login / logout)
  useEffect(() => {
    return useAuthStore.subscribe((state) => {
      if (state.isAuthenticated && state.user && state.accessToken) {
        writeCachedSession(state.user, state.accessToken);
      } else if (!state.isAuthenticated && !state.isLoading) {
        clearCachedSession();
      }
    });
  }, []);

  if (!bootstrapped) {
    return (
      <div className={SESSION_SHELL} suppressHydrationWarning>
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="animate-pulse text-xs tracking-wider text-muted-foreground">
            LOADING AEGIS SESSION...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default AuthProvider;
