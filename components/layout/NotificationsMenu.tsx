'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCheck,
  Inbox,
  MailWarning,
  Receipt,
} from 'lucide-react';
import { BellIcon } from '@/components/icons';
import { dashboardApi } from '@/lib/api/client';
import { routes } from '@/lib/routes';
import { formatPaise } from '@/lib/workflow';
import type { LateFeeAction } from '@/lib/types';

const READ_STORAGE_KEY = 'kr_notifications_read_v1';

type ReadState = {
  ids: string[];
  /** Failed-email alert is unread when live count is greater than this. */
  failedEmailSeenCount: number;
};

function loadReadState(): ReadState {
  if (typeof window === 'undefined') return { ids: [], failedEmailSeenCount: 0 };
  try {
    const raw = localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return { ids: [], failedEmailSeenCount: 0 };
    const parsed = JSON.parse(raw) as Partial<ReadState>;
    return {
      ids: Array.isArray(parsed.ids) ? parsed.ids.map(String) : [],
      failedEmailSeenCount:
        typeof parsed.failedEmailSeenCount === 'number'
          ? parsed.failedEmailSeenCount
          : 0,
    };
  } catch {
    return { ids: [], failedEmailSeenCount: 0 };
  }
}

function saveReadState(state: ReadState) {
  try {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore quota / private mode */
  }
}

function lateFeeKey(id: string) {
  return `late-fee:${id}`;
}

type NotificationsMenuProps = {
  enabled: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function NotificationsMenu({
  enabled,
  open,
  onOpenChange,
}: NotificationsMenuProps) {
  const [loading, setLoading] = useState(false);
  const [actions, setActions] = useState<LateFeeAction[]>([]);
  const [failedEmailCount, setFailedEmailCount] = useState(0);
  const [readState, setReadState] = useState<ReadState>({
    ids: [],
    failedEmailSeenCount: 0,
  });

  useEffect(() => {
    setReadState(loadReadState());
  }, []);

  const persistRead = useCallback((next: ReadState) => {
    setReadState(next);
    saveReadState(next);
  }, []);

  const unreadActions = useMemo(
    () => actions.filter((a) => !readState.ids.includes(lateFeeKey(a.id))),
    [actions, readState.ids]
  );

  const failedEmailUnread =
    failedEmailCount > 0 && failedEmailCount > readState.failedEmailSeenCount;

  const unreadCount =
    unreadActions.length + (failedEmailUnread ? 1 : 0);

  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const badges = await dashboardApi.getBadges();
      setActions(badges.pending_late_fees || []);
      setFailedEmailCount(badges.failed_email_invoices_count || 0);
    } catch {
      /* keep last known */
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    void refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!open) return;
    void refresh();
  }, [open, refresh]);

  const markLateFeeRead = useCallback(
    (id: string) => {
      const key = lateFeeKey(id);
      if (readState.ids.includes(key)) return;
      persistRead({ ...readState, ids: [...readState.ids, key] });
    },
    [persistRead, readState]
  );

  const markFailedEmailRead = useCallback(() => {
    persistRead({
      ...readState,
      failedEmailSeenCount: failedEmailCount,
    });
  }, [failedEmailCount, persistRead, readState]);

  const markAllRead = useCallback(() => {
    const keys = actions.map((a) => lateFeeKey(a.id));
    const merged = Array.from(new Set([...readState.ids, ...keys]));
    persistRead({
      ids: merged,
      failedEmailSeenCount: Math.max(
        readState.failedEmailSeenCount,
        failedEmailCount
      ),
    });
  }, [actions, failedEmailCount, persistRead, readState]);

  if (!enabled) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={
          unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
            : 'Notifications'
        }
        aria-label={
          unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
            : 'Notifications'
        }
        className={`relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] transition-colors ${
          open
            ? 'bg-bg text-text'
            : 'text-muted hover:bg-bg hover:text-text'
        }`}
      >
        <BellIcon size={16} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red-500 font-mono text-[10px] font-bold text-white ring-2 ring-surface">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={close} aria-hidden />
          <div
            role="dialog"
            aria-label="Notifications"
            className="absolute right-0 z-50 mt-2 w-[min(100vw-1.5rem,22rem)] overflow-hidden rounded-2xl border border-border bg-surface shadow-xl animate-in fade-in zoom-in-95 duration-100"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-text">Notifications</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {unreadCount > 0
                    ? `${unreadCount} unread`
                    : 'You’re all caught up'}
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-brand-red-500 transition-colors hover:bg-brand-red-tint"
                >
                  <CheckCheck className="h-3.5 w-3.5" aria-hidden />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[min(70vh,22rem)] overflow-y-auto">
              {loading && actions.length === 0 && failedEmailCount === 0 ? (
                <div className="space-y-2 px-4 py-4" aria-busy="true">
                  <div className="h-12 animate-pulse rounded-xl bg-bg" />
                  <div className="h-12 animate-pulse rounded-xl bg-bg" />
                </div>
              ) : unreadCount === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-bg text-muted">
                    <Inbox className="h-4 w-4" aria-hidden />
                  </div>
                  <p className="text-xs font-semibold text-text">No new alerts</p>
                  <p className="text-[11px] text-muted">
                    Read alerts stay hidden until something new comes in.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {unreadActions.map((action) => {
                    const feeLabel =
                      action.fee_type === 'percent'
                        ? `${action.fee_value}%`
                        : formatPaise((action.fee_value || 0) * 100);
                    return (
                      <li key={action.id} className="group">
                        <div className="flex gap-3 px-4 py-3">
                          <Link
                            href={routes.invoice(action.invoice_id)}
                            onClick={close}
                            className="flex min-w-0 flex-1 gap-3 transition-colors"
                          >
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-danger-tint text-danger">
                              <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="truncate text-xs font-bold text-text">
                                  {action.invoice_number || 'Invoice'} overdue
                                </p>
                                <Receipt
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-subtle"
                                  aria-hidden
                                />
                              </div>
                              <p className="mt-0.5 truncate text-[11px] font-medium text-muted">
                                {action.client_name || 'Client'}
                              </p>
                            <p className="mt-1 text-[11px] text-muted">
                              Suggested late fee{' '}
                              <span className="font-semibold text-text">
                                {formatPaise(action.fee_paise)}
                              </span>{' '}
                              ({feeLabel})
                              {action.reason ? ` · ${action.reason}` : ''}
                            </p>
                            </div>
                          </Link>
                          <button
                            type="button"
                            onClick={() => markLateFeeRead(action.id)}
                            className="mt-0.5 h-fit shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[10px] font-semibold text-muted transition-colors hover:bg-bg hover:text-text"
                            title="Mark as read"
                          >
                            Mark read
                          </button>
                        </div>
                      </li>
                    );
                  })}

                  {failedEmailUnread && (
                    <li>
                      <div className="flex gap-3 px-4 py-3">
                        <Link
                          href={routes.settings}
                          onClick={close}
                          className="flex min-w-0 flex-1 gap-3 transition-colors"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-yellow-tint text-brand-text-on-yellow">
                            <MailWarning className="h-3.5 w-3.5" aria-hidden />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-text">
                              {failedEmailCount} invoice email
                              {failedEmailCount === 1 ? '' : 's'} failed
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted">
                              Email did not send. Check email settings or resend from the invoice.
                            </p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={markFailedEmailRead}
                          className="mt-0.5 h-fit shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[10px] font-semibold text-muted transition-colors hover:bg-bg hover:text-text"
                          title="Mark as read"
                        >
                          Mark read
                        </button>
                      </div>
                    </li>
                  )}
                </ul>
              )}
            </div>

            <div className="border-t border-border bg-bg px-3 py-2">
              <Link
                href={routes.needsAction}
                onClick={close}
                className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-brand-red-500 transition-colors hover:bg-brand-red-tint"
              >
                Open overdue bills
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
