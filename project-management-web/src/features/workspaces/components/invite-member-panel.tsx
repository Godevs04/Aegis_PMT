'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, Loader2, Mail, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  useInviteWorkspaceMemberMutation,
  useWorkspaceMembersQuery,
} from '@/hooks/use-workspaces';
import { getApiErrorMessage } from '@/utils/api-error';

const INVITE_ROLES = [
  { value: 'workspace_admin', label: 'Workspace Admin' },
  { value: 'project_manager', label: 'Project Manager' },
  { value: 'team_lead', label: 'Team Lead' },
  { value: 'developer', label: 'Developer' },
  { value: 'qa', label: 'QA' },
  { value: 'viewer', label: 'Viewer' },
  { value: 'client', label: 'Client' },
] as const;

interface InviteMemberPanelProps {
  workspaceId: string;
}

export function InviteMemberPanel({ workspaceId }: InviteMemberPanelProps) {
  const { data: members, isLoading } = useWorkspaceMembersQuery(workspaceId);
  const inviteMutation = useInviteWorkspaceMemberMutation();

  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string>('developer');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const memberList = useMemo(() => {
    if (!members) return [];
    return Array.isArray(members) ? members : [];
  }, [members]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setInviteUrl(null);
    setCopied(false);
    if (!email.trim()) {
      setError('Email is required.');
      return;
    }
    try {
      const result = await inviteMutation.mutateAsync({
        workspaceId,
        email: email.trim().toLowerCase(),
        role,
      });
      setSuccess(`Invitation created for ${email.trim().toLowerCase()}.`);
      if (result?.inviteUrl) setInviteUrl(result.inviteUrl);
      setEmail('');
      setRole('developer');
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Failed to send invitation.'));
    }
  };

  const handleCopyLink = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy link. Select and copy it manually.');
    }
  };

  return (
    <div className="space-y-5 rounded-xl border border-border bg-card/50 p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Users className="h-4 w-4 text-primary" />
            Members & invites
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Invite teammates by email. Share the invite link if email delivery is unavailable.
          </p>
        </div>
      </div>

      <form onSubmit={handleInvite} className="space-y-3 rounded-lg border border-border/80 bg-background/40 p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_160px_auto]">
          <div className="space-y-1.5">
            <Label htmlFor="invite-email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="invite-email"
                type="email"
                placeholder="teammate@company.com"
                className="pl-9"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={inviteMutation.isPending}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger>
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                {INVITE_ROLES.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="submit" className="w-full sm:w-auto" disabled={inviteMutation.isPending}>
              {inviteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Invite
                </>
              )}
            </Button>
          </div>
        </div>

        {success ? (
          <p className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-400">
            {success}
          </p>
        ) : null}
        {inviteUrl ? (
          <div className="flex flex-col gap-2 rounded-md border border-border bg-secondary/30 p-3 sm:flex-row sm:items-center">
            <Input readOnly value={inviteUrl} className="font-mono text-xs" />
            <Button type="button" variant="secondary" size="sm" onClick={handleCopyLink}>
              {copied ? (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                  Copy link
                </>
              )}
            </Button>
          </div>
        ) : null}
        {error ? (
          <p className="rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
            {error}
          </p>
        ) : null}
      </form>

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Current members ({memberList.length})
        </p>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : memberList.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            No members loaded yet. Invite someone to get started.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
            {memberList.map((member, index) => {
              const user = member.userId;
              const roleLabel =
                typeof member.roleId === 'object'
                  ? member.roleId?.name || member.roleId?.slug
                  : member.role || 'member';
              const key = member._id || user?._id || `${roleLabel}-${index}`;
              return (
                <li key={key} className="flex items-center gap-3 bg-background/30 px-4 py-3">
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                    <AvatarFallback>{user?.name?.charAt(0)?.toUpperCase() || '?'}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {user?.name || 'Unknown user'}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs capitalize text-muted-foreground">
                    {String(roleLabel).replace(/_/g, ' ')}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default InviteMemberPanel;
