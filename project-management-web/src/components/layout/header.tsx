'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search } from 'lucide-react';
import { useSidebar } from './sidebar-context';
import { useAuthStore } from '@/store/auth-store';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { NotificationBell } from '@/components/notification/notification-bell';
import { openCommandPalette } from '@/components/command-palette';

/**
 * Breadcrumb mapping from pathname segments to human-readable labels.
 */
const BREADCRUMB_LABELS: Record<string, string> = {
  '': 'Dashboard',
  dashboard: 'Dashboard',
  projects: 'Projects',
  tasks: 'Tasks',
  teams: 'Teams',
  sprints: 'Sprints',
  calendar: 'Calendar',
  activity: 'Activity',
  analytics: 'Analytics',
  admin: 'Admin',
  settings: 'Settings',
  profile: 'Profile',
  security: 'Security',
  notifications: 'Notifications',
  workspace: 'Workspace',
};

export function Header() {
  const pathname = usePathname();
  const { toggleMobile } = useSidebar();
  const { user } = useAuthStore();

  const segments = pathname.split('/').filter(Boolean);
  const looksLikeId = (segment: string) => /^[a-f0-9]{24}$/i.test(segment);
  const breadcrumbs =
    segments.length === 0
      ? [{ label: 'Dashboard', href: '/dashboard' }]
      : segments.map((segment, index) => {
          const prev = segments[index - 1];
          let label =
            BREADCRUMB_LABELS[segment] ||
            segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
          if (looksLikeId(segment)) {
            label = prev === 'projects' ? 'Board' : 'Details';
          }
          return {
            label,
            href: '/' + segments.slice(0, index + 1).join('/'),
          };
        });

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-card/50 px-4 backdrop-blur-sm">
      <button
        type="button"
        onClick={toggleMobile}
        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <nav className="flex min-w-0 flex-1 items-center">
        <ol className="flex items-center space-x-1 text-sm">
          {breadcrumbs.map((crumb, index) => (
            <li key={crumb.href} className="flex items-center">
              {index > 0 && <span className="mx-1.5 text-muted-foreground/40">/</span>}
              {index === breadcrumbs.length - 1 ? (
                <span className="max-w-[200px] truncate font-medium text-foreground">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="max-w-[150px] truncate text-muted-foreground transition-colors hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex items-center gap-2">
        <ThemeToggle />

        <button
          type="button"
          onClick={() => openCommandPalette()}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          title="Search (⌘K)"
        >
          <Search className="h-4 w-4" />
        </button>

        <NotificationBell />

        <Link
          href="/settings/profile"
          className="rounded-full transition-all hover:ring-2 hover:ring-primary/30"
          title={user?.name || 'Profile'}
        >
          <Avatar className="h-8 w-8 border border-primary/20">
            <AvatarImage src={user?.avatarUrl} alt={user?.name || 'User'} />
            <AvatarFallback>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  );
}
