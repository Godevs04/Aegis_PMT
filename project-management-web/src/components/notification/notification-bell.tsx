'use client';

import React, { useState } from 'react';
import { Bell, Check, Inbox } from 'lucide-react';
import {
  useNotificationsQuery,
  useUnreadCountQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
} from '@/hooks/use-notifications';

type NotificationItem = {
  _id: string;
  isRead: boolean;
  type?: string;
  title?: string;
  message?: string;
  createdAt: string;
  actorId?: { name?: string };
};

export function NotificationBell() {
  const { data: listResponse, isLoading } = useNotificationsQuery(1, 20);
  const { data: unreadCount = 0 } = useUnreadCountQuery();
  const markReadMutation = useMarkReadMutation();
  const markAllReadMutation = useMarkAllReadMutation();
  const [isOpen, setIsOpen] = useState(false);

  const notifications: NotificationItem[] =
    listResponse?.data?.notifications ||
    listResponse?.data ||
    listResponse?.notifications ||
    [];

  const items = Array.isArray(notifications) ? notifications : [];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="relative flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        disabled={isLoading}
        title="Notifications"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-2.5 min-w-[10px] items-center justify-center rounded-full bg-primary px-0.5 text-[8px] font-bold text-primary-foreground">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} aria-hidden />
          <div className="absolute right-0 z-40 mt-2 w-80 rounded-xl border border-border bg-card p-2.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-2 pb-2">
              <span className="text-xs font-bold text-foreground">Notifications</span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllReadMutation.mutate()}
                  className="text-xs font-semibold text-primary hover:underline"
                  disabled={markAllReadMutation.isPending}
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="mt-2 max-h-72 space-y-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                  <Inbox className="mb-2 h-8 w-8 opacity-20" />
                  <span className="text-xs">No notifications yet</span>
                </div>
              ) : (
                items.map((notification) => {
                  const alertText =
                    notification.message ||
                    notification.title ||
                    (notification.type === 'TASK_ASSIGNED'
                      ? 'assigned you a task.'
                      : notification.type === 'COMMENT_ADDED'
                        ? 'commented on your task.'
                        : 'triggered an action.');

                  return (
                    <div
                      key={notification._id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (!notification.isRead) {
                          markReadMutation.mutate(notification._id);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !notification.isRead) {
                          markReadMutation.mutate(notification._id);
                        }
                      }}
                      className={`flex cursor-pointer items-start justify-between rounded-lg p-2 text-xs transition-colors ${
                        notification.isRead
                          ? 'text-muted-foreground hover:bg-secondary/60'
                          : 'bg-primary/5 font-medium text-foreground hover:bg-primary/10'
                      }`}
                    >
                      <div className="space-y-0.5 truncate pr-2">
                        <p className="truncate">
                          {notification.actorId?.name ? (
                            <>
                              <strong className="text-foreground">{notification.actorId.name}</strong>{' '}
                              {alertText}
                            </>
                          ) : (
                            alertText
                          )}
                        </p>
                        <span className="block text-xs text-muted-foreground">
                          {new Date(notification.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {!notification.isRead && (
                        <span className="shrink-0 self-center rounded p-1 text-primary">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default NotificationBell;
