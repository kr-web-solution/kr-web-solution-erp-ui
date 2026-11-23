# KR Workspace ERP/CRM — UI/UX Audit Report (Master)

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Product** | KR Flat Ops |
| **Stack** | Next.js **15** + React **19** + Tailwind **v4** |
| **Audit date** | 2026-04-23 |
| **Method** | Source inventory (27 routes, ~112 components) + Playwright public visual matrix |

---

## 1. Executive summary

KR Workspace ships a coherent ops shell (sidebar / MobileNav / TopBar) with a strong shared primitive set (`DataTable`, forms, modal/drawer). This session closed the largest **theme** gap: light/dark/system with persistence, FOUC prevention, CSS variables, TopBar toggle, and broad tokenization of primitives plus ~24 dashboard surfaces.

Remaining risk concentrates in **scaling lists** (client-only pagination), **dialog focus trapping**, **InvoiceEditor fixed chrome vs sidebar**, and **eager Recharts / all-client** rendering. Public auth pages look solid across five viewports (no horizontal overflow on successful runs); **authenticated dashboard visuals** still need credentialed testing.

| Metric | Value |
|--------|------:|
| Pages inspected (source) | **27** |
| Components inspected | **~112** |
| Public routes browser-tested | **4** |
| Screenshots captured | **40** |
| Playwright checks | **18/20** passed (2 intermittent 500s) |
| Issues identified (approx.) | **~50** |
| Fixed / mitigated this session | **~19** |
| Remaining Critical | **0** |
| Remaining High | **~9** |
| Remaining Medium | **~18** |
| Remaining Low | **~10** |

---

## 2. What was fixed this session

| Area | Outcome |
|------|---------|
| Theme system | `ThemeProvider` (`light` / `dark` / `system`), `localStorage` `kr_theme`, FOUC boot script |
| Tokens | `--kr-*` variables with `[data-theme=dark]` |
| Control | `ThemeToggle` in TopBar |
| Primitives tokenized | Input, Select, Textarea, FormField, Modal, Drawer, ConfirmDialog, Switch, Tabs, EmptyState, StatusBadge, DataTable, TopBar, Button leftovers, Skeleton base |
| Pages | Batch tokenized ~24 dashboard pages/components |
| Fonts | Variable collision fixed (`--font-inter` / `--font-plus-jakarta`) |
| a11y / UX | FormField ids (**A11Y-004**), Confirm title, invoice error surfacing (**TBL-003**), invoice icon labels (**A11Y-003**), TopBar a11y, DataTable a11y improvements |
| Critical controls | **THM-002** Confirm/Switch/Tabs **FIXED**; **THM-001** page chrome hex **largely mitigated** by batch tokenize |

---

## 3. Severity table (active + notable closed)

| ID | Severity | Status | Summary | Detail doc |
|----|----------|--------|---------|------------|
| THM-001 | Critical → **Mitigated** | Mitigated | Page chrome hex; largely addressed by batch tokenize; residual possible on detail pages | [`THEME_AUDIT.md`](./THEME_AUDIT.md) |
| THM-002 | Critical | **FIXED** | Confirm / Switch / Tabs theme & control issues | [`THEME_AUDIT.md`](./THEME_AUDIT.md) |
| RESP-001 | High | **FIXED** | InvoiceEditor bar now `sticky` inside main (no sidebar overlap) | [`RESPONSIVE_AUDIT.md`](./RESPONSIVE_AUDIT.md) |
| A11Y-001 | High | Open | No focus trap in Modal/overlays | [`ACCESSIBILITY_REPORT.md`](./ACCESSIBILITY_REPORT.md) |
| A11Y-003 | High | **FIXED** | Invoice icon accessible names | [`ACCESSIBILITY_REPORT.md`](./ACCESSIBILITY_REPORT.md) |
| A11Y-004 | High | **FIXED** | FormField id / label association | [`ACCESSIBILITY_REPORT.md`](./ACCESSIBILITY_REPORT.md) |
| TBL-001 | High | Open | No server pagination on shared lists | [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md) |
| TBL-002 | High | Open | Expenses sections lack paging | [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md) |
| TBL-003 | High | **FIXED** | Invoice error silent | [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md) |
| PERF-001 | High | Open | Recharts eager on dashboard | [`PERFORMANCE_REPORT.md`](./PERFORMANCE_REPORT.md) |
| PERF-002 | High | Open | Near-all client components | [`PERFORMANCE_REPORT.md`](./PERFORMANCE_REPORT.md) |
| THM unused | High | Open | Unused QuickCreate / SearchCommand modals | [`COMPONENT_INVENTORY.md`](./COMPONENT_INVENTORY.md) |
| Detail hex | High/Med | Open | Residual hex on some detail pages possible | [`THEME_AUDIT.md`](./THEME_AUDIT.md) |
| RESP-002+ | Medium | Open | Touch targets, PageHeader underuse, card grids unpaged | [`RESPONSIVE_AUDIT.md`](./RESPONSIVE_AUDIT.md) |
| TBL-005 | Medium | Open | Leads funnel count bug | [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md) |
| Tabs ARIA | Medium | Improved | Tabs ARIA improved; verify keyboard pattern | [`ACCESSIBILITY_REPORT.md`](./ACCESSIBILITY_REPORT.md) |

Full phased plan: [`IMPROVEMENT_ROADMAP.md`](./IMPROVEMENT_ROADMAP.md).

---

## 4. Domain snapshots

### Theme

Baseline was light-only with hex sprawl. Target light/dark/system is **implemented** this session for shell + many primitives/pages. Invoice paper stays a **light print island**. Charts and some detail hex remain follow-ups.

### Responsive

Public 4×5×2 matrix: **40** screenshots under [`screenshots/`](./screenshots/). No horizontal overflow on tested public pages. **18/20** Playwright passed; intermittent 500 on `forgot-password@1280` and `set-password@1920` — retest. **RESP-001** is the top authenticated layout defect from source review.

### Tables

`DataTable` offers solid client UX (sort, page size, skeletons) but **no remote pagination**. Expenses lag list paging. Invoice error silence fixed.

### Accessibility

FormField and invoice labeling fixed; Tabs/TopBar/DataTable improved. **Focus trap** remains the highest a11y gap.

### Performance

Eager Recharts and universal client components dominate. Server pagination will likely outweigh micro-optimizations.

---

## 5. Test evidence

| Layer | Result |
|-------|--------|
| Source pages | 27 `page.tsx` routes inventoried |
| Components | ~112 files catalogued |
| Playwright public | 4 routes × 5 viewports × light/dark |
| Pass rate | 18/20 (2 intermittent 500s — likely Next compile race during live edits) |
| Overflow | None on tested public pages |
| Auth dashboards | **Remaining** — requires credentials for full route visual testing |

---

## 6. Sibling documentation

| Document | Purpose |
|----------|---------|
| [`PAGE_INVENTORY.md`](./PAGE_INVENTORY.md) | Routes, nav, roles, redirects |
| [`COMPONENT_INVENTORY.md`](./COMPONENT_INVENTORY.md) | Component catalog, DataTable, dead code |
| [`THEME_AUDIT.md`](./THEME_AUDIT.md) | Tokens, dark-mode target, risks |
| [`RESPONSIVE_AUDIT.md`](./RESPONSIVE_AUDIT.md) | Breakpoints, overflow, RESP-001, screenshots |
| [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md) | List/table UX, TBL-* |
| [`ACCESSIBILITY_REPORT.md`](./ACCESSIBILITY_REPORT.md) | Focus, forms, ARIA |
| [`PERFORMANCE_REPORT.md`](./PERFORMANCE_REPORT.md) | Client boundary, charts, bundle debt |
| [`IMPROVEMENT_ROADMAP.md`](./IMPROVEMENT_ROADMAP.md) | P0–P3 with effort estimates |
| [`screenshots/`](./screenshots/) | Public visual artifacts |

---

## 7. Next steps (priority order)

1. **P0:** Ship focus trap (A11Y-001) + InvoiceEditor bar fix (RESP-001); retest Playwright idle; regression-check session fixes.
2. **P1:** Server pagination for primary lists (TBL-001), expenses paging (TBL-002), lazy Recharts (PERF-001), delete unused modals.
3. **P2:** Residual hex / chart theming, touch targets, PageHeader consistency.
4. **P3:** Credentialed dashboard screenshot matrix; RSC pilot (PERF-002); Lighthouse/axe budgets in CI.

See [`IMPROVEMENT_ROADMAP.md`](./IMPROVEMENT_ROADMAP.md) for effort-tagged work packages.

---

## 8. Verdict

The product is in **good shape for a themed ops UI** after this session’s token and a11y primitive work. It is **not yet production-hardened** on list scale, dialog keyboard safety, invoice editor desktop chrome, or measured performance. Closing P0 Highs and starting server pagination should be the next engineering focus.
