# KR Workspace ERP/CRM — Implementation Discovery (Stage 0)

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM |
| **Repos** | `kr-erp-ui` + `kr-erp-api` (monorepo) |
| **Stage** | **0 — Discovery only** |
| **Date** | 2026-04-23 |
| **Code modified** | **None** (this document only) |
| **Basis** | Audit suite under `docs/audit/` + source inspection of UI and API |

---

## 1. Executive finding

| Objective | Blocked on backend? | Can start after Stage 0 approval? |
|-----------|---------------------|-----------------------------------|
| **A11Y-001** Focus trap | No | **Yes** — Stage 1 |
| **TBL-001** Server pagination (lists) | **Yes** — API still returns full arrays | Stage 2 contract → Stage 3 API → Stage 3 UI migrate |
| **TBL-002** Expenses pagination | **Yes** — company-expenses is unpaged envelope | After invoice/client/lead migration |
| **PERF-001** Lazy Recharts | No | **Yes** — can run in parallel with Stage 1 or after |
| Regression / Playwright / axe | Partial | Public harness exists; **auth tests need seeded accounts** |

**Largest product risk for pagination:** the same `GET` list endpoints power both **tables** and **pickers** (invoice editor, project forms, client/project detail). Changing array → paged envelope without a compat path will break dropdowns and detail pages.

---

## 2. Repository structure

```
kr-web-solution-erp-crm/
├── kr-erp-api/          # FastAPI + SQLAlchemy async + PostgreSQL + Alembic
│   ├── main.py
│   ├── app/api/v1/      # mounts /api/v1
│   ├── app/routers/     # invoices, clients, leads, users, staff, company_expenses, …
│   ├── app/schemas.py
│   ├── app/core/        # auth dependencies, database helpers
│   └── tests/           # pytest + TestClient; no pagination tests
└── kr-erp-ui/           # Next.js 15 App Router + React 19 + Tailwind v4
    ├── app/(dashboard)/ # ERP pages (all client components)
    ├── components/ui/   # Modal, Drawer, DataTable, …
    ├── lib/api/client.ts
    ├── lib/types/common.types.ts  # unused PaginatedResponse
    ├── scripts/ui-audit.mjs       # public visual matrix only
    └── docs/audit/      # this suite
```

No Next.js `middleware.ts`. Auth is cookie JWT + client `AuthContext` + `RouteRoleGuard`.

---

## 3. Dependency inventory

### Frontend (`kr-erp-ui/package.json`)

| Present | Missing (relevant) |
|---------|-------------------|
| Next 15, React 19, TanStack Query 5, Recharts 3, Playwright (dev), motion, sonner, lucide | `@radix-ui/*`, `focus-trap*`, Headless UI, `@axe-core/playwright`, Vitest/Jest, `@playwright/test` as runner, `playwright.config.*` |

**Scripts today:** `dev`, `build`, `start`, `typecheck`, `audit:ui`. **No `test` script.**

**React Query:** mounted in `Providers` — **zero `useQuery` / `useMutation` call sites**. List pages use imperative `useEffect` + `*Api.list()`.

**Recommendation (A11Y):** do **not** add Radix Dialog. Prefer a shared `useFocusTrap` on existing `Modal` / `Drawer`. Optional micro-dep `focus-trap` only if stacked dialogs prove hard.

### Backend (`kr-erp-api`)

| Item | Detail |
|------|--------|
| Stack | FastAPI, SQLAlchemy 2 async, asyncpg, Pydantic v2, pytest |
| Pagination library | **None** |
| Closest pattern | `audit_logs`: `limit` + `offset` (no `total`) |
| Tenant model | **Single workspace** — role + `client_id` / membership; no multi-tenant `tenant_id` |

---

## 4. A11Y-001 — current state

### Primitives

| File | Escape | Scroll lock | Initial focus | Focus trap | Restore to opener | ARIA |
|------|--------|-------------|---------------|------------|-------------------|------|
| `components/ui/Modal.tsx` | ✓ | ✓ | ✓ (panel) | **✗** | **✗** | dialog + modal + labelledby |
| `components/ui/Drawer.tsx` | ✓ | ✓ | **✗** | **✗** | **✗** | dialog + modal + labelledby |
| `components/ui/ConfirmDialog.tsx` | via Modal | via Modal | via Modal | **✗** | **✗** | inherits; passes `title` |

**Known Modal gaps:** hardcoded `id="kr-modal-title"` (collision if stacked); no portal; background remains tabbable.

### Consumers (implementation surface = 3 primitives)

- **Modal:** clients, leads, projects, invoices detail, dashboard late-fee, settings invite, staff (+ me), expenses, project features, etc.
- **Drawer:** `staff/page.tsx` only (profile)
- **ConfirmDialog:** clients, leads, projects, invoices detail

Dead overlays (out of scope unless revived): `QuickCreateModal`, `SearchCommandModal` (no imports).

Native `window.confirm()` still used in several list/delete paths — bypasses ConfirmDialog.

### Files to modify (Stage 1)

1. `components/ui/Modal.tsx`
2. `components/ui/Drawer.tsx`
3. **New:** `components/ui/useFocusTrap.ts` (or `lib/a11y/useFocusTrap.ts`)
4. `ConfirmDialog.tsx` — only if primary-button initial focus / describedby needed
5. Tests (new): Playwright keyboard scenarios for Modal/Drawer/Confirm

Consumers should **not** need logic changes if the primitive is fixed correctly.

---

## 5. TBL-001 / TBL-002 — backend list reality

All primary lists load full result sets with `.scalars().all()` unless noted.

| Resource | Method / path | Response today | Params today | Auth |
|----------|---------------|----------------|--------------|------|
| Invoices | `GET /api/v1/invoices` | `InvoiceResponse[]` | `status`, `type` | No workers; clients see own non-drafts |
| Clients | `GET /api/v1/clients` | `ClientResponse[]` | none | Role-scoped |
| Leads | `GET /api/v1/leads` | `LeadResponse[]` | `status`, `search` | founder/admin |
| Users | `GET /api/v1/users` | `UserResponse[]` | none | founder/admin |
| Staff | `GET /api/v1/staff` | `StaffProfileResponse[]` | none | staff roles |
| Company expenses | `GET /api/v1/company-expenses` | `{ items, section_totals, month_total_paise, largest, upcoming_renewals }` | `section`, `month` | founder/admin |
| Projects | `GET /api/v1/projects` | `ProjectResponse[]` | `status` | role-scoped |
| Audit logs | `GET /api/v1/audit-logs` | array | `limit`, `offset` | — |

### Extra technical debt that affects paging correctness

1. **Invoice `overdue`** is computed **in Python** after load (`sent` + past `due_date`). Must move into SQL before paging by status.
2. **`live_series_tips`** scans live invoice numbers on every invoice list for `can_delete`.
3. **Clients** list does N+1 COUNTs per row.
4. **Staff** list does per-user leave-balance queries.
5. **Company expenses** loads the ledger **twice** (items + totals).
6. **No `created_at` indexes** on several tables that sort by `created_at.desc()`.

### Frontend list patterns

| Surface | UI | Fetch | Paging today |
|---------|----|-------|--------------|
| Invoices | `DataTable` | Full `invoicesApi.list()`; client KPIs/tabs/search | Client 5/10/25/50 |
| Clients | `DataTable` | Full clients + **full invoices** for balances | Client |
| Leads | `DataTable` + funnel | `list(status)`; search often client-side | Client; **TBL-005** funnel counts |
| Staff | Grouped cards + Drawer | Full `staffApi.list()` | None |
| Settings People | `DataTable` | Full `usersApi.list()` | Client (small) |
| Expenses sections | `<ul>` all items | `companyExpensesApi.list({section, month})` | **None (TBL-002)** |
| Projects | Table or cards | Full list | Client table / unpaged cards |

Unused but ready type: `lib/types/common.types.ts` → `PaginatedResponse<T> { items, total, skip, limit }`.

---

## 6. Proposed pagination contract (for Stage 2 agreement)

Align with existing UI type and audit-logs style; support the suggested page API via alias.

### Request (Query)

| Param | Type | Rules |
|-------|------|--------|
| `page` | int ≥ 1 | Optional convenience; maps to `skip = (page - 1) * page_size` |
| `page_size` | int | Alias of `limit`; default **25**; **max 100** |
| `skip` / `limit` | int | Alternate pair (match unused `PaginatedResponse` + audit-logs) |
| Existing filters | — | Keep: invoice `status`/`type`, lead `status`/`search`, expense `section`/`month`, etc. |
| `search` | string | Add where missing (invoices, clients) |
| `sort_by` | string | **Whitelist per resource** |
| `sort_order` | `asc` \| `desc` | Default resource-specific (invoices: `desc`) |

### Response (table endpoints)

```json
{
  "items": [],
  "pagination": {
    "page": 1,
    "page_size": 25,
    "total_items": 1250,
    "total_pages": 50,
    "has_next": true,
    "has_previous": false
  }
}
```

Also emit flat `total` / `skip` / `limit` **or** document a single canonical shape and update the unused TS type accordingly in Stage 2.

Company expenses: keep `section_totals`, `month_total_paise`, `largest`, `upcoming_renewals` as **full-dataset aggregates** (SQL `GROUP BY` / separate queries — not derived from the current page).

### Compatibility / migration (required)

**Breaking if:** array → envelope with no dual mode.

**Recommended approach (to approve in Stage 2):**

1. **Table lists** move to envelope + paging (coordinated UI cut: invoices → clients → leads → …).
2. **Pickers / editors** keep a full (or high-cap) catalog via one of:
   - `GET /api/v1/{resource}/options?q=` (id + label), or
   - `GET` with omitted paging params remains full array (**messy OpenAPI**), or
   - explicit `limit=500` + search for typeahead.
3. Prefer dedicated **options** endpoints for clients / projects / users.
4. Invoice detail pages that currently `list()` then filter client-side need `client_id` / `project_id` query filters (not present today).

### Auth

Preserve existing role rules. No new tenant layer. Soft-delete (`not_deleted`) must remain on list queries where used today.

---

## 7. PERF-001 — dashboard charts

| Item | Detail |
|------|--------|
| Location | `app/(dashboard)/dashboard/page.tsx` (~1360 lines) |
| Import | Static `recharts` (`ResponsiveContainer`, Area/Bar/Line, axes, Tooltip) |
| Islands | Privileged money overview (Area/Line); client billing BarChart |
| Keep eager | KPI cards, `Sparkline` (custom SVG), late-fee modal |
| Plan | Extract `components/dashboard/MoneyOverviewCharts.tsx` + `ClientBillingChart.tsx`; `next/dynamic(..., { ssr: false, loading })` |
| Theme | Chart hex hardcoded — keep behavior; optional CSS-var theming is **out of PERF-001** |
| Measurement | Bundle compare before/after (document in PERFORMANCE_IMPROVEMENT_REPORT) |

`next/dynamic` / `React.lazy` currently unused in the UI repo.

---

## 8. Tests & QA baseline

| Layer | Status |
|-------|--------|
| UI unit / component tests | **None** |
| UI Playwright specs | **None** (`*.spec.ts` absent) |
| `scripts/ui-audit.mjs` | Public routes × viewports × themes; HTTP + overflow |
| axe | **Not configured** |
| API pytest | Auth/isolation/list-as-array assertions; **no pagination tests** |
| Auth test accounts for UI | **Not documented** in UI; API tests use seeded founder/worker/client cookies via `TEST_DATABASE_URL` |

**Blocker for Stage 6 auth Playwright:** dedicated UI test credentials (or reuse API test seed + documented login). Must not use production PII.

---

## 9. Exact file touch list (planned)

### Stage 1 — A11Y-001

- `kr-erp-ui/components/ui/Modal.tsx`
- `kr-erp-ui/components/ui/Drawer.tsx`
- `kr-erp-ui/components/ui/useFocusTrap.ts` (new)
- Optional: `ConfirmDialog.tsx`
- New Playwright a11y specs under e.g. `kr-erp-ui/e2e/` or `tests/`

### Stage 2 — Contract docs only

- `docs/audit/PAGINATION_API_CONTRACT.md` (deliverable)

### Stage 3 — Backend pagination

- `kr-erp-api/app/core/pagination.py` (new)
- `kr-erp-api/app/schemas.py`
- `kr-erp-api/app/routers/invoices.py` (+ SQL overdue; tip cost)
- `kr-erp-api/app/routers/clients.py`
- `kr-erp-api/app/routers/leads.py`
- `kr-erp-api/app/routers/users.py`
- `kr-erp-api/app/routers/staff.py`
- `kr-erp-api/app/routers/company_expenses.py`
- Optionally `projects.py`
- `kr-erp-api/tests/test_pagination_*.py` (new)
- Index migrations **only with explicit approval**

### Stage 3 — Frontend remote DataTable + migrate

- `kr-erp-ui/components/ui/DataTable.tsx`
- `kr-erp-ui/lib/types/common.types.ts`
- `kr-erp-ui/lib/api/client.ts`
- Pages: `invoices/page.tsx` → `clients/page.tsx` → `leads/page.tsx` → staff/settings as appropriate

### Stage 4 — Expenses

- `components/expenses/ExpenseSectionPage.tsx`
- `companyExpensesApi.list` + types
- Routes under `/expenses/*` (thin wrappers)

### Stage 5 — Charts

- `app/(dashboard)/dashboard/page.tsx`
- New `components/dashboard/*Charts.tsx`

### Stage 6 — Reports

- Update audit reports listed in the master task
- Expand Playwright + axe where feasible

---

## 10. Proposed execution sequence (post-approval)

```text
Stage 0  Discovery                          ← YOU ARE HERE (no code)
    │
    ▼
Stage 1  A11Y-001 focus trap                [UI only] + focused tests
    │
    ▼
Stage 2  Agree PAGINATION_API_CONTRACT      [docs + API/UI sign-off]
    │
    ▼
Stage 3a Backend pagination (invoices first) + pytest
Stage 3b DataTable remote mode (client mode preserved)
Stage 3c Migrate invoices → clients → leads (one at a time)
    │
    ▼
Stage 4  Expenses paging (TBL-002)
    │
    ▼
Stage 5  PERF-001 lazy Recharts (+ bundle note)
    │      (PERF-001 may also run after Stage 1 in parallel)
    ▼
Stage 6  Regression: tsc, build, Playwright, axe, themes, roles
         Update all required audit deliverables
```

**Parallelization allowed after Stage 0 approval:** Stage 1 and Stage 5 (charts) can proceed while Stage 2 contract is written; Stage 3 UI remote primitive can be built against mocks before API lands.

---

## 11. Blockers & decisions needed before coding

| # | Decision / blocker | Recommendation |
|---|--------------------|----------------|
| 1 | Approve Stage 0 → proceed Stage 1 | Await your approval (per instructions) |
| 2 | Pagination response shape: `pagination{}` vs flat `total/skip/limit` | Prefer both flat fields + nested `pagination` **or** adopt `PaginatedResponse` and map `page` ↔ `skip` |
| 3 | Picker strategy for clients/projects/users/invoices | Dedicated `/options` endpoints |
| 4 | Breaking change window | Coordinated UI+API cut per resource; update pytest that assume arrays |
| 5 | Index migrations | Propose in Stage 3; **do not apply** without explicit approval |
| 6 | UI test credentials | Document seeded founder/worker/client for Playwright |
| 7 | Add `@playwright/test` + axe? | Yes for Stage 1/6 regression; keep `playwright` or upgrade to `@playwright/test` |
| 8 | Introduce React Query for lists? | **Optional** — not required; keep imperative + stable query keys if adopted |
| 9 | RESP-001 | Already **FIXED** in prior session (sticky editor bar) — do not re-plan as open |

---

## 12. Definition of ready (per stage)

| Stage | Ready when |
|-------|------------|
| 1 | Stage 0 approved; Modal/Drawer files identified |
| 2 | Stage 1 independently tested; contract reviewed |
| 3 | Contract signed; picker strategy chosen; pytest plan ready |
| 4 | Company-expenses envelope paging fields agreed |
| 5 | Chart extract targets named; baseline bundle optional |
| 6 | Auth test account available OR public-only + documented gap |

---

## 13. Related documents

- [`UI_UX_AUDIT_REPORT.md`](./UI_UX_AUDIT_REPORT.md)
- [`ACCESSIBILITY_REPORT.md`](./ACCESSIBILITY_REPORT.md)
- [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md)
- [`PERFORMANCE_REPORT.md`](./PERFORMANCE_REPORT.md)
- [`IMPROVEMENT_ROADMAP.md`](./IMPROVEMENT_ROADMAP.md)
- [`COMPONENT_INVENTORY.md`](./COMPONENT_INVENTORY.md)
- [`PAGE_INVENTORY.md`](./PAGE_INVENTORY.md)

**Next deliverables (after approval, not written yet):**  
`ACCESSIBILITY_FIX_REPORT.md`, `PAGINATION_API_CONTRACT.md`, `PAGINATION_IMPLEMENTATION_REPORT.md`, `PERFORMANCE_IMPROVEMENT_REPORT.md`, `REGRESSION_TEST_REPORT.md`, plus updates to roadmap and master audit.

---

## 14. Stage 0 status

| Check | Result |
|-------|--------|
| Audit reports read | ✓ |
| Frontend structure / deps / tests | ✓ |
| Backend architecture / list APIs | ✓ |
| Files to modify recorded | ✓ |
| Blockers recorded | ✓ |
| Application code modified | **No** |
| Implementation started | **No — awaiting approval** |
