'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth-store';
import workspaceService from '@/services/workspace-service';
import { getApiErrorMessage } from '@/utils/api-error';
import { useWorkspaceStore } from '@/store/workspace-store';

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const setCurrentWorkspaceId = useWorkspaceStore((s) => s.setCurrentWorkspaceId);

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    token ? 'idle' : 'error'
  );
  const [message, setMessage] = useState(
    token ? 'Preparing to accept your invitation…' : 'Missing invitation token.'
  );

  useEffect(() => {
    if (!token || authLoading) return;

    if (!isAuthenticated) {
      const next = `/invite/accept?token=${encodeURIComponent(token)}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
      return;
    }

    let cancelled = false;
    const accept = async () => {
      setStatus('loading');
      try {
        const workspace = await workspaceService.acceptInvitation(token);
        if (cancelled) return;
        setCurrentWorkspaceId(workspace._id);
        setStatus('success');
        setMessage(`You joined ${workspace.name}. Redirecting to dashboard…`);
        setTimeout(() => router.replace('/dashboard'), 1200);
      } catch (err: unknown) {
        if (cancelled) return;
        setStatus('error');
        setMessage(getApiErrorMessage(err, 'Invitation is invalid or expired.'));
      }
    };

    void accept();
    return () => {
      cancelled = true;
    };
  }, [token, authLoading, isAuthenticated, router, setCurrentWorkspaceId]);

  return (
    <div className="w-full rounded-2xl border border-border bg-card/50 p-8 text-center shadow-2xl backdrop-blur-md">
      {status === 'loading' || status === 'idle' ? (
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <h2 className="text-xl font-bold text-foreground">Accepting invitation</h2>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      ) : null}

      {status === 'success' ? (
        <div className="flex flex-col items-center space-y-4">
          <CheckCircle2 className="h-12 w-12 text-emerald-500" />
          <h2 className="text-xl font-bold text-foreground">Welcome aboard</h2>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="flex flex-col items-center space-y-4">
          <XCircle className="h-12 w-12 text-destructive" />
          <h2 className="text-xl font-bold text-foreground">Invitation failed</h2>
          <p className="text-sm text-destructive">{message}</p>
          <Button onClick={() => router.push('/dashboard')} variant="outline">
            Go to dashboard
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <div className="flex w-full justify-center p-8">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        }
      >
        <AcceptInviteContent />
      </Suspense>
    </AuthShell>
  );
}
