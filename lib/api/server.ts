import { cookies } from 'next/headers';
import type {
  SessionUser,
  DashboardSummary,
  StaffAdminHome,
  CompanySettings,
  User,
  EmailTemplate,
  AuditLogEntry,
} from '../types';
import type { DashboardPeriod, OptionsResponse } from './client';

export type SettingsScreenPayload = {
  settings: CompanySettings;
  users: User[];
  templates: EmailTemplate[];
  client_options: OptionsResponse;
  lead_options: OptionsResponse;
  audit: AuditLogEntry[];
};

/**
 * Server-side API fetch via API_INTERNAL_URL + auth cookie.
 * Used for SSR first paint; CSR pages keep using lib/api/client.ts.
 *
 * Pattern for every screen:
 * 1. Server page calls fetchApiServer (or a typed helper below)
 * 2. Pass result as initial* props into a client *View
 * 3. Filters / period changes refetch the same endpoint via client.ts
 */
export async function fetchApiServer<T>(
  path: string,
  init?: RequestInit
): Promise<T | null> {
  const base = (process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || '').replace(
    /\/$/,
    ''
  );
  if (!base) return null;

  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join('; ');

  const url = path.startsWith('http') ? path : `${base}${path.startsWith('/') ? '' : '/'}${path}`;

  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.headers || {}),
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    if (res.status === 204) return {} as T;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchSessionUser(): Promise<SessionUser | null> {
  return fetchApiServer<SessionUser>('/api/v1/auth/me');
}

export async function fetchDashboardSummary(
  period: DashboardPeriod = 'month'
): Promise<DashboardSummary | null> {
  return fetchApiServer<DashboardSummary>(
    `/api/v1/dashboard?period=${encodeURIComponent(period)}`
  );
}

export async function fetchSettingsScreen(): Promise<SettingsScreenPayload | null> {
  return fetchApiServer<SettingsScreenPayload>('/api/v1/settings/screen');
}

export async function fetchStaffAdminHome(): Promise<StaffAdminHome | null> {
  return fetchApiServer<StaffAdminHome>('/api/v1/staff/admin-home');
}
