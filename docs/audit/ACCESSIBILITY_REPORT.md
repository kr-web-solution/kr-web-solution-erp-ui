# KR Workspace ERP/CRM — Accessibility Report

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Product** | KR Flat Ops (Next.js 15 + React 19 + Tailwind v4) |
| **Audit date** | 2026-04-23 |
| **Scope** | Focus management, forms, ARIA, keyboard, contrast readiness with theme |
| **Sources** | Source review of primitives + pages; public Playwright visuals (not a full axe run) |
| **Standard target** | WCAG 2.2 AA (directional — not a certified audit) |

---

## 1. Method & limits

| Covered | Not covered / remaining |
|---------|-------------------------|
| Source review of `Modal`, `Drawer`, `FormField`, `Tabs`, `ConfirmDialog`, TopBar, invoice actions | Full authenticated keyboard crawl |
| Theme tokenization (contrast depends on `--kr-*` / semantic tokens) | Automated axe/Lighthouse a11y on every route |
| Public route screenshots (visual only) | Screen-reader scripted pass |

Auth pages/dashboard deep a11y still need **credentialed** testing.

---

## 2. Findings

### A11Y-001 — No focus trap in overlays (High)

| Field | Detail |
|-------|--------|
| **ID** | A11Y-001 |
| **Severity** | **High** |
| **Status** | Open |
| **Location** | `Modal` / related overlays (`Drawer`, custom modals if revived) |
| **Problem** | Modal supports Escape, initial focus, `aria-modal`, labelled title, close control — but **Tab does not cycle inside the dialog**. Focus can escape to background content. |
| **Impact** | Keyboard and assistive-tech users lose dialog context; violates common dialog pattern expectations. |
| **Direction** | Implement focus trap (Tab/Shift+Tab cycle) + restore focus to opener on close; apply same contract to `Drawer`. |

### A11Y-003 — Invoice icon control labels (High → Fixed)

| Field | Detail |
|-------|--------|
| **ID** | A11Y-003 |
| **Severity** | High (was) |
| **Status** | **FIXED** this session |
| **Problem** | Icon-only invoice actions lacked adequate accessible names. |
| **Resolution** | Labels / `aria-label` coverage added for those controls. |

### A11Y-004 — FormField id / label association (High → Fixed)

| Field | Detail |
|-------|--------|
| **ID** | A11Y-004 |
| **Severity** | High (was) |
| **Status** | **FIXED** this session |
| **Problem** | Form fields did not reliably associate labels via stable `id` / `htmlFor`. |
| **Resolution** | `FormField` id wiring corrected. |

### Supporting fixes this session

| Area | Change |
|------|--------|
| ConfirmDialog | Title / confirm semantics improved (was Critical THM-002 cluster) |
| Tabs | ARIA improved (roles/selected state) — Medium residual polish may remain |
| TopBar | a11y improvements (theme toggle + chrome controls) |
| DataTable | a11y improvements (headers / interactive controls) |
| Switch / Confirm / Tabs tokens | Theme + control consistency (THM-002 **FIXED**) |

---

## 3. Medium / Low a11y backlog

| ID | Severity | Topic | Notes |
|----|----------|-------|-------|
| A11Y-005 | Medium | Touch / hit targets | Some icon buttons undersized for pointer/touch |
| A11Y-006 | Medium | Tabs residual | ARIA improved; verify roving tabindex / arrow keys if product expects tabs widget pattern |
| A11Y-007 | Medium | Skip link / landmarks | `main#main-content` present; confirm skip-link still works under dark theme tokens |
| A11Y-008 | Low | Live regions | Prefer polite announcements for save/toast-critical failures where Sonner alone is insufficient |
| A11Y-009 | Low | Chart non-text | Recharts dashboard needs text alternatives / table fallback for KPI series |
| A11Y-010 | Low | Reduced motion | Global `prefers-reduced-motion` exists; verify motion icons respect it |

---

## 4. Theme & contrast note

Session delivered:

- `ThemeProvider` (`light` / `dark` / `system`) + `localStorage` `kr_theme` + FOUC prevention script
- CSS `--kr-*` variables with `[data-theme=dark]`
- `ThemeToggle` in TopBar
- Batch tokenization of primitives and ~24 dashboard pages/components

**Residual:** Detail pages may still carry literal hex that ignores theme (contrast risk in dark). Invoice **paper** remains a light print island by design (see [`THEME_AUDIT.md`](./THEME_AUDIT.md)).

Contrast of brand red/yellow on dark surfaces should be spot-checked after residual hex cleanup.

---

## 5. Acceptance criteria (a11y)

- [ ] Focus trap + restore on `Modal` / `Drawer` / `ConfirmDialog` (A11Y-001)
- [ ] Icon-only controls named — **invoice set done** (A11Y-003); audit other surfaces
- [ ] Form labels programmatically associated — **FormField done** (A11Y-004)
- [ ] Credentialed keyboard pass: login → dashboard → modal → table sort → logout
- [ ] Dark theme: body text / borders / focus rings meet AA on shell chrome

---

## 6. Related docs

- Theme → [`THEME_AUDIT.md`](./THEME_AUDIT.md)
- Components → [`COMPONENT_INVENTORY.md`](./COMPONENT_INVENTORY.md)
- Master → [`UI_UX_AUDIT_REPORT.md`](./UI_UX_AUDIT_REPORT.md)
- Roadmap → [`IMPROVEMENT_ROADMAP.md`](./IMPROVEMENT_ROADMAP.md)
