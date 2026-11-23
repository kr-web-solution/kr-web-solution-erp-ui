# KR Workspace ERP/CRM — Responsive Audit

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Product** | KR Flat Ops (Next.js 15 + React 19 + Tailwind v4) |
| **Audit date** | 2026-04-23 |
| **Scope** | Breakpoints, overflow, shell chrome, public visual matrix, invoice editor bar |
| **Sources** | Source review of layouts/pages; Playwright public screenshots in `docs/audit/screenshots/` |

---

## 1. Method

| Layer | Coverage |
|-------|----------|
| Source | App shell (`AppShell`, `Sidebar`, `MobileNav`, `TopBar`), list/detail pages, `InvoiceEditor` sticky chrome |
| Browser | **4 public routes** × **5 viewports** × **light/dark** = **40 screenshots** |
| Auth dashboards | **Not** fully browser-tested (credentials required) — remaining work |

### 1.1 Viewport matrix (Playwright)

| Label | Width | Typical intent |
|-------|------:|----------------|
| `320` | 320px | Narrow phone / minimum usable |
| `375` | 375px | Common phone |
| `768` | 768px | Tablet / MobileNav → desktop transition zone |
| `1280` | 1280px | Laptop desktop shell |
| `1920` | 1920px | Wide desktop |

Themes: light + dark for each pair.

### 1.2 Public routes tested

| Route | Screenshot prefix |
|-------|-------------------|
| `/login` | `login_*` |
| `/forgot-password` | `forgot-password_*` |
| `/reset-password` | `reset-password_*` |
| `/set-password` | `set-password_*` |

Results: **18/20** Playwright checks passed. Intermittent **500** on `forgot-password@1280` and `set-password@1920` (likely Next compile race during live edits — **retest**). Most public routes returned **200 OK**. **No horizontal overflow** observed on tested public pages.

---

## 2. Shell & breakpoint model

| Concern | Finding |
|---------|---------|
| Desktop sidebar | Present from `lg` upward (`Sidebar`) |
| Mobile navigation | `MobileNav` drawer for `<lg` |
| Main content | Scrollable `main#main-content` inside `AppShell` |
| Tables | `DataTable` wraps with horizontal scroll (`min-w-[640px]`) — intentional narrow overflow containment |
| Touch targets | Mixed; some icon-only controls likely under ~44×44px (see Medium issues) |

---

## 3. Findings

### RESP-001 — InvoiceEditor fixed bottom bar overlaps sidebar (High)

| Field | Detail |
|-------|--------|
| **ID** | RESP-001 |
| **Severity** | **High** |
| **Status** | Open |
| **Location** | `components/invoices/InvoiceEditor.tsx` — `fixed bottom-0 left-0 right-0 z-40` action bar |
| **Problem** | Full-viewport-width fixed bar ignores desktop sidebar width. On `lg+`, the bar paints under/over the sidebar column instead of aligning to the content column. |
| **Impact** | Save/actions chrome competes with nav; visual collision; possible click-target confusion on wide layouts. |
| **Direction** | Constrain bar to main content column (e.g. offset by sidebar width / `left` from shell, or sticky inside scroll region rather than `left-0 right-0` viewport). |

> If still present after shell work, treat as **High**, not Critical. Remaining Critical count for the product is **0–1** depending on product judgment; this audit classifies RESP-001 as High.

### Public matrix — overflow & HTTP

| Check | Result |
|-------|--------|
| Horizontal overflow (public 4 routes × viewports) | **None** on successful runs |
| HTTP 200 | Most public route/viewport combos |
| Intermittent 500 | `forgot-password@1280`, `set-password@1920` — retest when idle |

### Dashboard routes (remaining)

Full responsive visual QA for authenticated routes (projects, invoices list/editor, expenses, settings, etc.) requires credentials. Source review flags RESP-001; card grids / tables rely on scroll wrappers rather than responsive column collapse in several places (see Medium).

---

## 4. Medium / Low responsive notes

| ID | Severity | Topic | Notes |
|----|----------|-------|-------|
| RESP-002 | Medium | Touch targets | Icon buttons in TopBar / table actions may fall below comfortable touch size on 320–375 |
| RESP-003 | Medium | Card / board grids unpaged | Dense card layouts (e.g. projects) grow vertically without paging — usable but heavy on phone |
| RESP-004 | Low | PageHeader underuse | Inconsistent page title strip density across list vs detail |
| RESP-005 | Low | Auth intermittent 500s | Environment/compile race; not layout defects — retest |

---

## 5. Screenshot index

Artifacts live under [`docs/audit/screenshots/`](./screenshots/). Naming: `{route}_{width}_{theme}.png` (40 files expected when matrix complete).

Example set for login:

- `login_320_light.png` / `login_320_dark.png`
- `login_375_*`, `login_768_*`, `login_1280_*`, `login_1920_*`

---

## 6. Acceptance criteria (responsive)

- [ ] InvoiceEditor action bar aligns to content column on desktop (RESP-001)
- [ ] Public matrix retest: 20/20 green, no 500s when compile is idle
- [ ] Authenticated smoke: key list + editor routes at 375 / 768 / 1280 light+dark (credentials)
- [ ] No unintended page-level horizontal scroll outside table wrappers
- [ ] Primary actions meet ~44px touch guidance on MobileNav surfaces

---

## 7. Related docs

- Master → [`UI_UX_AUDIT_REPORT.md`](./UI_UX_AUDIT_REPORT.md)
- Tables → [`TABLE_UX_AUDIT.md`](./TABLE_UX_AUDIT.md)
- Theme → [`THEME_AUDIT.md`](./THEME_AUDIT.md)
- Roadmap → [`IMPROVEMENT_ROADMAP.md`](./IMPROVEMENT_ROADMAP.md)
