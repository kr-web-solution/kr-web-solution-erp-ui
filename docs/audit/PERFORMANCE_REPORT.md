# KR Workspace ERP/CRM — Performance Report

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Product** | KR Flat Ops (Next.js 15 + React 19 + Tailwind v4) |
| **Audit date** | 2026-04-23 |
| **Scope** | Client boundary, chart bundling, list data volume, dead code weight |
| **Sources** | Source architecture review; Playwright public smoke (not Lighthouse CI) |

---

## 1. Architecture snapshot

| Factor | Observation |
|--------|-------------|
| Rendering model | App Router; dashboard pages overwhelmingly **`'use client'`** |
| Data | TanStack React Query 5 |
| Charts | Recharts 3 — imported eagerly on dashboard |
| Motion | `motion` on icon set |
| Theme | Client `ThemeProvider` + boot script (FOUC prevention) — acceptable cost for UX |

Public Playwright: most routes **200**; **no horizontal overflow** on tested public pages. Intermittent 500s attributed to compile race (not runtime perf regressions).

---

## 2. Findings

### PERF-001 — Recharts eager on dashboard (High)

| Field | Detail |
|-------|--------|
| **ID** | PERF-001 |
| **Severity** | **High** |
| **Status** | Open |
| **Location** | `app/(dashboard)/dashboard/page.tsx` (static `recharts` imports) |
| **Problem** | Chart library ships in the primary dashboard client graph without lazy/`next/dynamic` splitting. |
| **Impact** | Larger JS for every dashboard visit, including users who may not need all chart series immediately. |
| **Direction** | `dynamic(() => import(...), { ssr: false })` for chart panels; or extract `DashboardCharts` lazy child; keep KPI numbers SSR/client-light if split later. |

### PERF-002 — Near-all client components (High)

| Field | Detail |
|-------|--------|
| **ID** | PERF-002 |
| **Severity** | **High** |
| **Status** | Open |
| **Problem** | ~All interactive routes and shared UI are client components; little server-component payload streaming for shell/content. |
| **Impact** | Heavier hydration; weaker progressive rendering vs a hybrid RSC split. |
| **Direction** | Incremental: static shells / headers as server components; isolate interactive islands (tables, forms, charts). Not a one-shot rewrite. |

### Related high-impact data costs (cross-link)

| ID | Doc | Note |
|----|-----|------|
| TBL-001 | [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md) | Client-only pagination → large JSON + render |
| TBL-002 | same | Expenses without paging → long DOM |
| TBL-004 | same | Unpaged card grids |

---

## 3. Medium / Low performance notes

| ID | Severity | Topic | Notes |
|----|----------|-------|-------|
| PERF-003 | Medium | Dead modals | Unused `QuickCreateModal` / `SearchCommandModal` still in tree as code — remove to cut bundle/confusion (also theme/chrome debt) |
| PERF-004 | Medium | Dead UI primitives | `Card`, `Badge`, `Timeline`, `ErrorState` unused — delete or adopt |
| PERF-005 | Low | Motion icons | Extra animation JS; mitigated by reduced-motion CSS — monitor |
| PERF-006 | Low | Invoice paper | Heavy print components — acceptable if route-split to invoice flows only |
| PERF-007 | Low | Intermittent public 500s | Dev compile race — retest; not a production perf defect by itself |

---

## 4. Measurement backlog (not yet run as CI)

| Check | Status |
|-------|--------|
| Lighthouse / Web Vitals on `/login` + `/dashboard` | Remaining |
| Bundle analyzer (`@next/bundle-analyzer`) for recharts / motion | Remaining |
| React Profiler on invoice editor + large tables | Remaining |
| Authenticated route screenshot + timing matrix | Remaining (credentials) |

---

## 5. Acceptance criteria (performance)

- [ ] Dashboard charts lazy-loaded (PERF-001)
- [ ] At least one list + one detail route demonstrates meaningful RSC/server shell split (PERF-002 pilot)
- [ ] Primary lists server-paginated (TBL-001) — largest runtime win
- [ ] Dead modals/primitives removed (PERF-003/004)
- [ ] Public matrix stable 20/20 without compile-race 500s

---

## 6. Related docs

- Tables → [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md)
- Pages → [`PAGE_INVENTORY.md`](./PAGE_INVENTORY.md)
- Master → [`UI_UX_AUDIT_REPORT.md`](./UI_UX_AUDIT_REPORT.md)
- Roadmap → [`IMPROVEMENT_ROADMAP.md`](./IMPROVEMENT_ROADMAP.md)
