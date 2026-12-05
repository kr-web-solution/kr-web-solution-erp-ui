'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User as UserIcon, ChevronDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { BellIcon, LogoutIcon, MenuIcon } from '@/components/icons';
import { useAuth } from '@/lib/auth/AuthContext';
import { Avatar } from '@/components/ui/Avatar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { dashboardApi } from '@/lib/api/client';
import { breadcrumbsFor, routes } from '@/lib/routes';
import { isPrivileged, roleLabel } from '@/lib/roles';

interface TopBarProps {
  onOpenMobileMenu: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}

export function TopBar({
  onOpenMobileMenu,
  sidebarCollapsed = false,
  onToggleSidebar,
}: TopBarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [needsActionCount, setNeedsActionCount] = useState<number>(0);

  // Fetch overdue count for founder bell badge
  useEffect(() => {
    if (isPrivileged(user?.role)) {
      dashboardApi
        .getSummary()
        .then((sum) => {
          const count = (sum.needs_action_invoices?.length || 0) + (sum.failed_email_invoices_count || 0);
          setNeedsActionCount(count);
        })
        .catch(() => {});
    }
  }, [user]);

  // Format today's date in Asia/Kolkata
  const todayFormatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  const breadcrumbs = breadcrumbsFor(pathname);
  const sidebarToggleLabel = sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    <header className="sticky top-0 z-40 flex h-14 w-full min-w-0 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:h-16 sm:gap-4 sm:px-4 lg:px-5 xl:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onOpenMobileMenu();
          }}
          className="relative z-50 -ml-1 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-text hover:bg-bg active:bg-neutral lg:hidden"
          aria-label="Open mobile navigation"
        >
          <MenuIcon size={20} />
        </button>

        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors duration-200 hover:bg-bg hover:text-text lg:inline-flex"
            title={sidebarToggleLabel}
            aria-label={sidebarToggleLabel}
            aria-pressed={sidebarCollapsed}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden />
            )}
          </button>
        )}

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 truncate text-xs text-muted">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.href + idx}>
                {idx > 0 && <span className="text-subtle">/</span>}
                {isLast ? (
                  <span className="truncate font-bold text-brand-red-500">{crumb.label}</span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="hidden truncate font-medium hover:text-text sm:inline"
                  >
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />

        {isPrivileged(user?.role) && (
          <Link
            href={routes.needsAction}
            title={
              needsActionCount > 0
                ? `${needsActionCount} overdue invoices need decision`
                : 'Notifications'
            }
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-bg hover:text-text"
            aria-label={
              needsActionCount > 0
                ? `${needsActionCount} items need action`
                : 'Notifications'
            }
          >
            <BellIcon size={16} />
            {needsActionCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red-500 font-mono text-[10px] font-bold text-white ring-2 ring-surface">
                {needsActionCount > 9 ? '9+' : needsActionCount}
              </span>
            )}
          </Link>
        )}

        <div className="hidden items-center rounded-[10px] border border-border bg-bg px-2.5 py-1 font-mono text-xs font-medium text-muted tabular-nums select-none md:flex">
          {todayFormatted}
        </div>

        {user && (
          <span className="hidden items-center rounded-full border border-border bg-bg px-2 py-0.5 text-[10px] font-bold tracking-wider text-muted uppercase sm:inline-flex">
            {roleLabel(user.role)}
          </span>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            aria-expanded={profileDropdownOpen}
            aria-haspopup="menu"
            className="flex cursor-pointer items-center gap-2 rounded-xl p-1 transition-colors select-none hover:bg-bg"
            aria-label="Account menu"
          >
            <Avatar
              name={user?.full_name || 'KR'}
              size="sm"
              className="h-8 w-8 text-[11px]"
            />
            <span className="hidden max-w-[120px] truncate text-xs font-bold text-text lg:inline">
              {user?.full_name}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>

          {profileDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileDropdownOpen(false)}
              />
              <div
                role="menu"
                className="absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-border bg-surface py-1 shadow-xl animate-in fade-in zoom-in-95 duration-100"
              >
                <div className="border-b border-border px-4 py-2.5">
                  <div className="truncate text-xs font-bold text-text">
                    {user?.full_name}
                  </div>
                  <div className="truncate text-[11px] text-muted">{user?.email}</div>
                </div>

                <Link
                  href="/profile"
                  role="menuitem"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-text transition-colors hover:bg-bg"
                >
                  <UserIcon className="h-4 w-4 text-muted" />
                  <span>My Profile</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    logout();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 border-t border-border px-4 py-2 text-left text-xs font-semibold text-danger transition-colors hover:bg-danger-tint"
                >
                  <LogoutIcon size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
