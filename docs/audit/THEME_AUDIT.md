# KR Workspace ERP/CRM — Theme Audit

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Audit date** | 2026-04-23 |
| **Scope** | Color architecture, tokens, dark-mode readiness |
| **Sources** | `app/globals.css`, `app/layout.tsx`, `components/shared/Providers.tsx`, charts, invoice paper |

> **Parallel work note:** A `lib/theme/ThemeProvider.tsx` may appear or land while this audit is consumed. This document records **(A) pre-audit / baseline light-only architecture** as of inventory, and **(B) required target state** for light / dark / system. Treat (A) as the contract the UI was built against; treat (B) as the implementation goal.

---

## A. Pre-audit state (light-only baseline)

### A.1 Architecture summary

| Check | Baseline finding |
|-------|------------------|
| Color modes shipped | **Light only** |
| `next-themes` | **Not installed** |
| Theme provider in React tree | **`Providers` wires Auth + React Query only** — no theme context mounted |
| Tailwind `dark:` variants | **Absent** across app (no `dark:` usage found) |
| `html` / `body` theme class | Static light classes / CSS variables |
| FOUC historically | **N/A** — single light theme; no preference flash possible |
| `viewport.themeColor` | Hardcoded `#F6F7F9` (light chrome) |
| `color-scheme` | Not set for dual mode |

Root body (baseline) uses literal light hex in `app/layout.tsx` (`bg-[#F6F7F9]`, `text-[#0F172A]`) **in addition to** CSS variables — double source of truth.

### A.2 Token list (`app/globals.css` `@theme`)

#### Brand

| Token | Value |
|-------|-------|
| `--color-brand-red-500` | `#E32B2B` |
| `--color-brand-red-hover` | `#C81F26` |
| `--color-brand-red-active` | `#A8171E` |
| `--color-brand-red-tint` | `#FFF1F0` |
| `--color-brand-logo-red` | `#FF3330` |
| `--color-brand-yellow-400` | `#FADC59` |
| `--color-brand-yellow-hover` | `#F5D23E` |
| `--color-brand-yellow-tint` | `#FEF6D8` |
| `--color-brand-text-on-yellow` | `#5B4300` |

#### Ink / surfaces / text

| Token | Value |
|-------|-------|
| `--color-ink-900` | `#12141C` |
| `--color-ink-800` | `#1D202B` |
| `--color-ink-700` | `#272B38` |
| `--color-bg` | `#F6F7F9` |
| `--color-surface` | `#FFFFFF` |
| `--color-border` | `#E6E8EE` |
| `--color-text` | `#0F172A` |
| `--color-muted` | `#64748B` |
| `--color-subtle` | `#94A3B8` |

#### Semantic

| Token | Value |
|-------|-------|
| `--color-success` | `#16A34A` |
| `--color-success-tint` | `#E8F7EE` |
| `--color-info` | `#2563EB` |
| `--color-info-tint` | `#E8F0FE` |
| `--color-danger` | `#B91C1C` |
| `--color-danger-tint` | `#FDECEC` |
| `--color-violet` | `#7C3AED` |
| `--color-violet-tint` | `#F1EAFE` |
| `--color-neutral` | `#EEF1F5` |

#### Typography & density

| Token | Value |
|-------|-------|
| `--font-sans` | Inter stack via `var(--font-sans)` |
| `--font-heading` | Plus Jakarta Sans stack |
| `--spacing-ops-1` … `--spacing-ops-6` | `8px` … `32px` |

#### Duplicate `:root` aliases (`@layer base`)

Also defined (parallel to `@theme`): `--bg`, `--surface`, `--border`, `--text`, `--muted`, `--subtle`, `--brand`, `--accent`. Prefer Tailwind `@theme` color utilities (`bg-bg`, `text-muted`, etc.) consistently.

Utility classes: `.ops-surface`, `.ops-page`, `.ops-eyebrow`, `.ops-column-wash`, `.ops-progress`.

### A.3 Chart hardcoding

Dashboard Recharts (`app/(dashboard)/dashboard/page.tsx`) and `Sparkline` bake light-theme colors:

| Element | Typical literals |
|---------|------------------|
| Grid / axes | `#E6E8EE`, `#94A3B8` |
| Tooltip | `#12141C` bg / `#FFFFFF` text |
| Billed series | `#C9A227` (+ gradient stops) |
| Collected series | `#E32B2B` |
| Spend series | `#2563EB` |
| Sparkline | `#16A34A` / `#E32B2B` + rgba fills |

These **will not** follow CSS variable theme switches until refactored to `getComputedStyle` / chart token helpers / `currentColor`.

### A.4 Invoice paper island

`components/ui/invoice-paper/**` (+ `PaperInvoice`, `InvoicePaperStage`) is a **print/PDF fidelity island**:

- Large volume of absolute hex (document chrome, status ribbon via `STATUS_BADGE` in `helpers.ts`)
- Paper formats: A3–A6, letter, legal, tabloid, B4/B5, executive (layout + token files)
- Intentionally light “paper” regardless of app chrome theme

**Baseline rule (keep):** App shell may go dark; invoice **sheet** stays light for print/PDF unless product explicitly requests a dark preview mode.

### A.5 WIP file (if present during parallel work)

| File | Role | Wired into tree? |
|------|------|------------------|
| `lib/theme/ThemeProvider.tsx` | Preference `light` \| `dark` \| `system`, `localStorage` key `kr_theme`, sets `data-theme` / `.dark` / `colorScheme` / theme-color meta | **Not** imported by baseline `Providers.tsx` |

If this file exists without wiring + CSS dual tokens, the product remains light-only at runtime.

---

## B. Required target state (light / dark / system)

### B.1 Product requirements

| Requirement | Target |
|-------------|--------|
| Modes | `light`, `dark`, `system` |
| Persistence | `localStorage` (e.g. `kr_theme`) |
| Resolved theme | Derived from preference + `prefers-color-scheme` |
| Anti-FOUC | Inline boot script **before** paint (or equivalent) applying class/`data-theme` |
| CSS model | Semantic CSS variables on `:root` and `.dark` / `[data-theme="dark"]` |
| Tailwind | Prefer token utilities; optional `dark:` only where variables insufficient |
| Charts | Read CSS variables or shared chart palette object keyed by resolved theme |
| Invoice paper | Remain light island (document exception) |
| Brand | Keep KR red/yellow; do not replace with purple SaaS defaults |

### B.2 Recommended CSS variable strategy

1. **Keep `@theme` names** (`--color-bg`, `--color-surface`, …) as the public API for Tailwind.
2. **Define dual values:**
   - `:root` / `[data-theme="light"]` → current light palette
   - `.dark` / `[data-theme="dark"]` → inverted surfaces, adjusted borders/muted, same brand accents (verify WCAG on red/yellow)
3. **Remove duplicated hard hex** from `layout.tsx` body classes; use `bg-bg text-text`.
4. **Scrollbar / skip-link / Sonner** styles must consume variables (today: hardcoded light).
5. **StatusBadge / form controls / TopBar** migrate from `bg-[#…]` to semantic tokens (`bg-success-tint`, `text-danger`, etc.).

Example shape (illustrative — exact dark hex to be design-approved):

```css
:root, [data-theme="light"] {
  --color-bg: #F6F7F9;
  --color-surface: #FFFFFF;
  --color-text: #0F172A;
  /* … */
}

.dark, [data-theme="dark"] {
  --color-bg: #0B0D14;
  --color-surface: #12141C;
  --color-text: #F1F5F9;
  /* brand reds/yellows retained; tints darkened */
}
```

### B.3 Provider + anti-FOUC

| Step | Detail |
|------|--------|
| 1. Boot script | In `app/layout.tsx` `<head>`: read `localStorage.krkr_theme`)`, resolve system, set `document.documentElement` class/`data-theme` **synchronously** |
| 2. Provider | Mount `ThemeProvider` inside `Providers` (client); hydrate preference; listen to `matchMedia` when `system` |
| 3. Controls | Settings and/or TopBar cycle: Light → Dark → System |
| 4. Meta | Update `theme-color` on resolve (`#F6F7F9` light / dark chrome e.g. `#0B0D14`) |
| 5. FOUC | Without boot script, system/dark users flash light — **must ship together** |

Baseline FOUC was N/A; **target FOUC is a real risk** once dual themes exist.

### B.4 Persistence contract

| Key | Values | Fallback |
|-----|--------|----------|
| `kr_theme` | `light` \| `dark` \| `system` | `system` (or `light` if product prefers ops default) |

Respect storage failures (private mode) by staying on in-memory preference.

### B.5 Chart & paper follow-ups

| Surface | Target behavior |
|---------|-----------------|
| Recharts / Sparkline | Palette from CSS vars (`--color-border`, `--color-brand-red-500`, …) or `useTheme().resolvedTheme` map |
| Invoice paper | Unchanged light document; optional “chrome around paper” uses app tokens |
| PDF export | Always light paper |

---

## C. Risks (baseline → target)

| Risk | Severity | Notes |
|------|----------|-------|
| Hex sprawl | High | Hundreds of arbitrary Tailwind colors ignore variable swaps |
| Four status systems | Medium | Dark variants multiply inconsistency |
| Chart literals | Medium | Unreadable or low-contrast on dark without refactor |
| Layout body hex | Medium | Overrides CSS variables on first paint |
| Missing anti-FOUC | High (once dual theme) | Must add boot script with provider |
| Invoice island confusion | Low | Document exception so designers don’t “darken the PDF” |
| Partial ThemeProvider | Medium | Shipping provider without dual CSS looks “broken dark mode” |
| Sonner / portals | Low–Med | Toast styles currently light-bordered inline |

---

## D. Recommendations (implementation order)

1. **Lock token API** — single semantic set for bg/surface/border/text/muted/brand/semantic; approve dark values against WCAG AA for text and key CTAs.
2. **Anti-FOUC boot + ThemeProvider wiring** — preference persistence + `data-theme` / `.dark`.
3. **Strip layout/body hex**; rely on variables.
4. **Migrate chrome** (AppShell, TopBar, Sidebar, Modal/Drawer overlays) to tokens.
5. **Migrate StatusBadge** maps to token classes (kills the largest interactive hex map).
6. **Chart palette helper** for dashboard + Sparkline.
7. **Leave invoice-paper** as light island; document in code comment.
8. **Delete or adopt dead** `Badge` / unused status helpers to avoid a fifth system during theming.
9. **QA matrix** — light, dark, system (OS toggle), print invoice, reduced motion.

---

## E. Acceptance criteria (target done)

- [ ] User can choose Light / Dark / System; choice survives reload
- [ ] No visible light flash on dark preference (anti-FOUC)
- [ ] App chrome (shell, tables, forms, modals) tracks resolved theme via CSS variables
- [ ] Charts remain legible in both themes
- [ ] Invoice paper/PDF remains light and printable
- [ ] Brand red/yellow retained; no purple-default theme drift
- [ ] `theme-color` meta matches resolved chrome

---

## F. Related docs

- Page inventory → [`PAGE_INVENTORY.md`](./PAGE_INVENTORY.md)
- Component inventory → [`COMPONENT_INVENTORY.md`](./COMPONENT_INVENTORY.md)
- Visual source → `design-system/kr-erp/MASTER.md`
