# KR Workspace ERP/CRM — Improvement Roadmap

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Product** | KR Flat Ops |
| **Audit date** | 2026-04-23 |
| **Basis** | UI/UX audit suite under `docs/audit/` |
| **Issue inventory** | ~50 identified · ~18 fixed this session · ~10 High · ~18 Medium · ~10 Low remaining |

Effort key: **S** ≤ 0.5 day · **M** 1–2 days · **L** 3–5 days · **XL** > 1 week (often cross-API).

---

## P0 — Stabilize & close Critical / worst High (this sprint)

Goal: no Critical open; unblock keyboard dialogs and invoice desktop chrome; confirm theme mitigations.

| Item | IDs | Effort | Outcome |
|------|-----|--------|---------|
| Focus trap + restore on Modal/Drawer/Confirm | A11Y-001 | **M** | Keyboard-safe dialogs |
| InvoiceEditor bar aligns to content column | RESP-001 | **S–M** | No sidebar overlap on `lg+` |
| Retest public Playwright matrix idle | RESP-005 / PERF-007 | **S** | 20/20 green; drop compile-race noise |
| Spot-check residual detail-page hex in dark | THM residual | **S–M** | Confirm THM-001 stays mitigated |
| Regression: FormField ids, invoice errors/ARIA, Confirm title | A11Y-003/004, TBL-003, THM-002 | **S** | Lock session fixes |

**Exit:** Remaining Critical **0**; RESP-001 and A11Y-001 closed or scheduled with owners.

---

## P1 — Data UX & performance (next 1–2 sprints)

Goal: lists scale; dashboard JS shrinks; expenses parity.

| Item | IDs | Effort | Outcome |
|------|-----|--------|---------|
| Server pagination + totals for primary lists | TBL-001 | **L–XL** | API + `DataTable` remote mode |
| Expenses section paging | TBL-002 | **M** | Parity with other lists |
| Lazy-load Recharts dashboard panels | PERF-001 | **S–M** | Smaller dashboard chunk |
| Lead funnel count accuracy | TBL-005 | **S–M** | Trustworthy funnel chrome |
| Remove unused QuickCreate / SearchCommand | PERF-003 / THM unused | **S** | Less dead chrome |
| Delete or adopt dead primitives (`Card`, `Badge`, `Timeline`, `ErrorState`) | PERF-004 | **S** | Cleaner inventory |

**Exit:** At least invoices + one CRM list on server pages; charts lazy; dead modals gone.

---

## P2 — Theme polish, a11y depth, shell consistency (following sprints)

Goal: dark mode durable; touch/ARIA polish; consistent page chrome.

| Item | IDs | Effort | Outcome |
|------|-----|--------|---------|
| Finish residual hex on detail/settings pages | THM residual | **M–L** | Chrome fully token-driven |
| Chart palette from CSS variables / theme map | THEME charts | **M** | Legible dark charts |
| Touch target pass (TopBar, table actions, MobileNav) | RESP-002 / A11Y-005 | **M** | ~44px primary hits |
| Tabs keyboard pattern verification | A11Y-006 | **S** | Predictable tab widgets |
| PageHeader adoption consistency | RESP-004 | **S–M** | Uniform titles/actions |
| Card grid paging or virtual window | TBL-004 | **M** | Projects mobile/desktop density |

**Exit:** Theme acceptance criteria in [`THEME_AUDIT.md`](./THEME_AUDIT.md) largely checked; a11y Medium set reduced.

---

## P3 — Architecture & coverage (backlog)

Goal: hybrid rendering, certified a11y/perf evidence, full visual matrix.

| Item | IDs | Effort | Outcome |
|------|-----|--------|---------|
| Pilot RSC shells + client islands | PERF-002 | **L–XL** | Hydration reduction pattern |
| Credentialed dashboard visual matrix (5 viewports × themes) | Responsive remaining | **M–L** | Screenshots for auth routes |
| Lighthouse / Web Vitals + bundle analyzer in CI | PERF measurement | **M** | Ongoing budgets |
| Automated axe on public + sample auth routes | A11Y measurement | **M** | Regression net |
| Table virtualization only if client lists remain huge | TBL-007 | **L** | Optional after TBL-001 |
| Bulk row actions (product-driven) | TBL-006 | **L** | Ops efficiency |

**Exit:** Measurable budgets + auth visual baseline; PERF-002 pattern documented.

---

## Already done this session (do not re-plan)

| Area | Notes |
|------|-------|
| Theme system | `ThemeProvider` light/dark/system, `kr_theme`, FOUC script, `--kr-*` + `[data-theme=dark]`, `ThemeToggle` |
| Primitives tokenized | Input, Select, Textarea, FormField, Modal, Drawer, ConfirmDialog, Switch, Tabs, EmptyState, StatusBadge, DataTable, TopBar, Button leftovers, Skeleton base |
| Batch tokenize | ~24 dashboard pages/components |
| Font collision | `--font-inter` / `--font-plus-jakarta` fixed |
| a11y/UX fixes | FormField ids, Confirm title, invoice error + aria, TopBar a11y, DataTable a11y, invoice icon labels |
| Critical theme controls | THM-002 Confirm/Switch/Tabs **FIXED**; THM-001 page chrome hex **largely mitigated** |

Approx. **~18** issues closed or mitigated in-session.

---

## Suggested sequencing diagram

```text
P0: A11Y-001 ──┬── RESP-001 ──┬── public retest
               │              │
               └──────────────┴── lock session regressions
                         │
                         ▼
P1: TBL-001 (API) ── TBL-002 ── PERF-001 ── dead code removal
                         │
                         ▼
P2: residual hex ── charts theme ── touch/PageHeader
                         │
                         ▼
P3: RSC pilot ── auth screenshots ── CI budgets
```

---

## Related docs

- Master → [`UI_UX_AUDIT_REPORT.md`](./UI_UX_AUDIT_REPORT.md)
- Responsive → [`RESPONSIVE_AUDIT.md`](./RESPONSIVE_AUDIT.md)
- Tables → [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md)
- Accessibility → [`ACCESSIBILITY_REPORT.md`](./ACCESSIBILITY_REPORT.md)
- Performance → [`PERFORMANCE_REPORT.md`](./PERFORMANCE_REPORT.md)
- Theme → [`THEME_AUDIT.md`](./THEME_AUDIT.md)
