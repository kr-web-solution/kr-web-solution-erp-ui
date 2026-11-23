# KR Workspace ERP/CRM — Page Inventory

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Audit date** | 2026-04-23 |
| **Scope** | App Router pages, layouts, nav, auth/role gates, redirects |
| **Source of truth** | `app/**/page.tsx`, `lib/nav.ts`, `lib/routes.ts`, `lib/routeRoles.ts`, `lib/auth/AuthContext.tsx`, `next.config.mjs` |

---

## 1. Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js **15.2** (App Router) |
| UI | React **19**, TypeScript **5.7** |
| Styling | Tailwind CSS **v4** (`@theme` in `app/globals.css`) |
| Data | TanStack React Query **5** |
| Charts | Recharts **3** |
| Motion | `motion` **14** (icon animations) |
| Icons | Lucide React + local `components/icons/*` (motion-aware) |
| Auth UX | Client `AuthContext` + OAuth helpers (`@azure/msal-browser`, Google button) |
| Toasts | Sonner |
| Node | `>=20` |

**Not present:** `middleware.ts`, `next-themes` package.

---

## 2. Layout tree

```
app/layout.tsx                          # Root: fonts, Providers, Toaster, globals.css
├── app/page.tsx                        # / → client redirect (login | home)
├── app/login/page.tsx
├── app/forgot-password/page.tsx
├── app/reset-password/page.tsx
├── app/set-password/page.tsx
├── app/onboarding/profile/page.tsx     # Outside (dashboard); gated by AuthContext
├── app/error.tsx
├── app/not-found.tsx
├── app/loading.tsx
├── app/api/[...path]/route.ts          # Runtime API proxy → API_INTERNAL_URL
└── app/(dashboard)/layout.tsx          # AuthenticatedLayout
    └── AuthenticatedLayout
        └── AppShell
            ├── Sidebar (desktop)
            ├── MobileNav
            ├── TopBar
            └── main#main-content
                └── RouteRoleGuard
                    └── page content
    ├── (dashboard)/loading.tsx
    └── (dashboard)/**/page.tsx         # Authenticated ERP pages
```

| Shell piece | Path | Role |
|-------------|------|------|
| Root layout | `app/layout.tsx` | Fonts (`--font-heading`, `--font-sans`), `Providers`, Sonner |
| Providers | `components/shared/Providers.tsx` | `QueryClientProvider` + `AuthProvider` |
| Dashboard layout | `app/(dashboard)/layout.tsx` | Wraps with `AuthenticatedLayout` |
| App shell | `components/layout/AppShell.tsx` | Sidebar / MobileNav / TopBar / scrollable main |
| Role guard | `components/shared/RouteRoleGuard.tsx` | Deep-link role checks via `canAccessPath` |

---

## 3. Complete route tables

### 3.1 Public / unauthenticated utility (6)

| Route | File | Notes |
|-------|------|-------|
| `/` | `app/page.tsx` | Soft gate: → `/login` or role home |
| `/login` | `app/login/page.tsx` | Email/password + Google/Microsoft |
| `/forgot-password` | `app/forgot-password/page.tsx` | Public |
| `/reset-password` | `app/reset-password/page.tsx` | Token query; → `/login` |
| `/set-password` | `app/set-password/page.tsx` | Invite / first-password; public |
| `/onboarding/profile` | `app/onboarding/profile/page.tsx` | Requires session; blocks until `profile_completed` |

`AuthContext` `PUBLIC_ROUTES`: `/login`, `/forgot-password`, `/reset-password`, `/set-password`.  
Onboarding is authenticated but pre–App Shell.

### 3.2 Authenticated dashboard (21)

| Route | File | Nav section | Primary roles (nav / guard) |
|-------|------|-------------|-----------------------------|
| `/dashboard` | `(dashboard)/dashboard/page.tsx` | MAIN | admin, founder_ceo, client |
| `/projects` | `(dashboard)/projects/page.tsx` | MAIN | admin, founder_ceo, worker, client |
| `/projects/[id]` | `(dashboard)/projects/[id]/page.tsx` | via `/projects` prefix | same |
| `/clients` | `(dashboard)/clients/page.tsx` | MAIN | admin, founder_ceo |
| `/clients/[id]` | `(dashboard)/clients/[id]/page.tsx` | via `/clients` prefix | same |
| `/staff` | `(dashboard)/staff/page.tsx` | MAIN | admin, founder_ceo |
| `/staff/me` | `(dashboard)/staff/me/page.tsx` | MAIN (workers) | worker |
| `/leads` | `(dashboard)/leads/page.tsx` | SALES | admin, founder_ceo |
| `/leads/new` | `(dashboard)/leads/new/page.tsx` | via `/leads` prefix | same |
| `/leads/[id]` | `(dashboard)/leads/[id]/page.tsx` | via `/leads` prefix | same |
| `/invoices` | `(dashboard)/invoices/page.tsx` | FINANCE | admin, founder_ceo, client |
| `/invoices/new` | `(dashboard)/invoices/new/page.tsx` | privileged extra | admin, founder_ceo |
| `/invoices/[id]` | `(dashboard)/invoices/[id]/page.tsx` | via `/invoices` prefix | admin, founder_ceo, client |
| `/invoices/[id]/edit` | `(dashboard)/invoices/[id]/edit/page.tsx` | privileged extra | admin, founder_ceo |
| `/expenses` | `(dashboard)/expenses/page.tsx` | FINANCE | admin, founder_ceo |
| `/expenses/recurring` | `(dashboard)/expenses/recurring/page.tsx` | Expenses child | admin, founder_ceo |
| `/expenses/daily` | `(dashboard)/expenses/daily/page.tsx` | Expenses child | admin, founder_ceo |
| `/expenses/upgrades` | `(dashboard)/expenses/upgrades/page.tsx` | Expenses child | admin, founder_ceo |
| `/expenses/other` | `(dashboard)/expenses/other/page.tsx` | Expenses child | admin, founder_ceo |
| `/settings` | `(dashboard)/settings/page.tsx` | ADMIN | admin, founder_ceo |
| `/profile` | `(dashboard)/profile/page.tsx` | **not in nav** | any authenticated (API enforces) |

### 3.3 Framework / infrastructure (non-`page.tsx`)

| Artifact | Path | Purpose |
|----------|------|---------|
| Error boundary UI | `app/error.tsx` | Route-level error |
| 404 | `app/not-found.tsx` | Not found |
| Root loading | `app/loading.tsx` | Suspense fallback |
| Dashboard loading | `app/(dashboard)/loading.tsx` | Authenticated segment fallback |
| API proxy | `app/api/[...path]/route.ts` | Forwards `/api/*` → backend (`API_INTERNAL_URL`) |

---

## 4. Navigation config (`lib/nav.ts`)

Canonical sections: **MAIN / SALES / FINANCE / ADMIN**.

| Section | Item | `href` | Roles | `matchPrefix` | Children |
|---------|------|--------|-------|---------------|----------|
| MAIN | Dashboard | `/dashboard` | admin, founder_ceo, client | — | — |
| MAIN | My work | `/staff/me` | worker | — | — |
| MAIN | Projects | `/projects` | admin, founder_ceo, worker, client | yes | — |
| MAIN | Clients | `/clients` | admin, founder_ceo | yes | — |
| MAIN | Staff | `/staff` | admin, founder_ceo | yes | — |
| SALES | Leads | `/leads` | admin, founder_ceo | yes | — |
| FINANCE | Invoices | `/invoices` | admin, founder_ceo, client | yes | — |
| FINANCE | Expenses | `/expenses` | admin, founder_ceo | yes* | Recurring, Daily, Upgrades, Other |
| ADMIN | Settings | `/settings` | admin, founder_ceo | yes | — |

\* Parent with children: active highlight is exact-only on parent; children highlight independently (`isNavItemActive`).

Expense child hrefs (all `admin` | `founder_ceo`):

| Label | Href |
|-------|------|
| Recurring | `/expenses/recurring` |
| Daily | `/expenses/daily` |
| Upgrades | `/expenses/upgrades` |
| Other | `/expenses/other` |

Helpers exported: `labelForNavItem`, `isNavItemActive`, `isNavItemOrChildActive`, flat `NAV_ITEMS` / `MAIN_NAV_ITEMS`, legacy `NAV_GROUPS`.

Route helpers live in `lib/routes.ts` (prefer over hard-coded strings). Breadcrumbs: `breadcrumbsFor(pathname)`.

---

## 5. Orphan / non-nav pages

Pages that exist as routes but are **not** listed as top-level (or child) nav items:

| Route | Access path | Classification |
|-------|-------------|----------------|
| `/profile` | TopBar → “My Profile”; dashboard quick link | Authenticated orphan (intentional) |
| `/leads/new`, `/leads/[id]` | From Leads UI | Covered by `/leads` prefix rule |
| `/projects/[id]`, `/clients/[id]` | From list pages | Covered by parent prefix |
| `/invoices/new`, `/invoices/[id]`, `/invoices/[id]/edit` | From Invoices UI | Prefix + privileged extras |
| `/`, auth utility, onboarding | Auth flows | Outside sidebar by design |

**Primary nav orphan:** `/profile` only.

---

## 6. Auth & role matrix

### 6.1 Auth model

| Concern | Implementation |
|---------|----------------|
| Session | Cookie/API via `authApi.me()` in `AuthContext` |
| Gate | Client-side in `AuthProvider` (no `middleware.ts`) |
| Unauthenticated → protected | `router.replace('/login')` |
| Authenticated → public auth pages | → `postAuthDestination` (onboarding or role home) |
| Incomplete profile | Force `/onboarding/profile` |
| Role deep-links | `RouteRoleGuard` + `canAccessPath` / `rolesForPath` |
| API authority | Backend 403 remains source of truth |

Role homes:

| Role | Default home |
|------|--------------|
| `worker` | `/staff/me` |
| `admin`, `founder_ceo`, `client` | `/dashboard` |

Privileged roles (`lib/roles.ts`): `admin`, `founder_ceo`.

### 6.2 Access matrix (nav + `routeRoles`)

| Path pattern | admin | founder_ceo | worker | client |
|--------------|:-----:|:-----------:|:------:|:------:|
| `/dashboard` | ✓ | ✓ | ✗ → `/staff/me` | ✓ |
| `/staff/me` | —* | —* | ✓ | —* |
| `/projects`, `/projects/*` | ✓ | ✓ | ✓ | ✓ |
| `/clients`, `/clients/*` | ✓ | ✓ | ✗ | ✗ |
| `/staff` (directory) | ✓ | ✓ | ✗ (page redirects) | ✗ |
| `/leads`, `/leads/*` | ✓ | ✓ | ✗ | ✗ |
| `/invoices` list/detail | ✓ | ✓ | ✗ | ✓ |
| `/invoices/new`, `/invoices/:id/edit` | ✓ | ✓ | ✗ | ✗ |
| `/expenses`, `/expenses/*` | ✓ | ✓ | ✗ | ✗ |
| `/settings` | ✓ | ✓ | ✗ | ✗ |
| `/profile` | ✓† | ✓† | ✓† | ✓† |

\* Not in worker/admin nav as primary for all roles; workers use My work.  
† No role rule → allowed when authenticated; API still scopes data.

---

## 7. Settings — in-page tabs (not routes)

`/settings` is a **single route**. Sub-areas are client tabs (`SUB_NAV`), not URL segments:

| Tab id | Label | Content focus |
|--------|-------|---------------|
| `profile` | Company | Company profile, GST, logo, audit of profile fields |
| `smtp` | Email | SMTP config + test send |
| `users` | People | User invite/list |
| `templates` | Templates | Email templates |
| `automation` | Billing | Billing / automation settings |

Legacy URL `/settings/company` redirects to `/settings` (see §8). Tab state is local React state (`activeTab`), not reflected in the path.

---

## 8. Legacy redirects (`next.config.mjs`)

All `permanent: false` (temporary redirects):

| Source | Destination |
|--------|-------------|
| `/app` | `/dashboard` |
| `/app/projects`, `/app/projects/:path*` | `/projects`, `/projects/:path*` |
| `/app/clients`, `/app/clients/:path*` | `/clients`, `/clients/:path*` |
| `/pipeline`, `/pipeline/:path*` | `/dashboard` |
| `/app/pipeline`, `/app/pipeline/:path*` | `/dashboard` |
| `/app/crm/leads`, `/app/crm/leads/:path*` | `/leads`, `/leads/:path*` |
| `/crm/leads`, `/crm/leads/:path*` | `/leads`, `/leads/:path*` |
| `/app/finance/invoices`, `/app/finance/invoices/:path*` | `/invoices`, `/invoices/:path*` |
| `/finance/invoices`, `/finance/invoices/:path*` | `/invoices`, `/invoices/:path*` |
| `/app/settings`, `/app/settings/:path*` | `/settings` |
| `/settings/company` | `/settings` |

API is **not** rewritten in `next.config`; runtime proxy only (`app/api/[...path]/route.ts`).

---

## 9. Totals

| Metric | Count |
|--------|------:|
| `page.tsx` route files | **27** |
| Public / root / auth utility pages | 6 |
| Authenticated `(dashboard)` pages | 21 |
| Nav sections | 4 (MAIN, SALES, FINANCE, ADMIN) |
| Top-level nav items (excl. expense children) | 9 |
| Expense child nav items | 4 |
| Settings in-page tabs | 5 |
| Legacy redirect rules | 19 source patterns |
| `middleware.ts` | **0** (none) |
| Special UI: `error` / `not-found` / `loading` (root + dashboard) | 4 files |
| API proxy route | 1 (`[...path]`) |

---

## 10. Related docs

- Component inventory → [`COMPONENT_INVENTORY.md`](./COMPONENT_INVENTORY.md)
- Theme / dark-mode audit → [`THEME_AUDIT.md`](./THEME_AUDIT.md)
