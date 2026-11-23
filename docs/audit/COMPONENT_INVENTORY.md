# KR Workspace ERP/CRM — Component Inventory

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Audit date** | 2026-04-23 |
| **Scope** | `components/**`, `design-system/**` |
| **Method** | Filesystem inventory + import graph (dead = no consumers outside own file) |

---

## 1. Top-level map

| Area | Path | Kind | Notes |
|------|------|------|-------|
| App components | `components/` | React TSX/TS | Production UI |
| Design system docs | `design-system/kr-erp/` | Markdown only | No React primitives; MASTER + page notes |

There is **no** `design-system/**/*.tsx` package of shared UI. Tokens live in `app/globals.css` `@theme`; visual guidance in `design-system/kr-erp/MASTER.md`.

---

## 2. `components/` catalog by category

### 2.1 Layout

| Component | File | Token vs hex | Notes |
|-----------|------|--------------|-------|
| `AppShell` | `layout/AppShell.tsx` | Token-leaning (`bg-bg`, `text-text`) | Sidebar + TopBar + MobileNav |
| `Sidebar` | `layout/Sidebar.tsx` | Mixed | Role-filtered `NAV_SECTIONS` |
| `TopBar` | `layout/TopBar.tsx` | **Hex-heavy** | Breadcrumbs, bell, profile menu |
| `MobileNav` | `layout/MobileNav.tsx` | Mixed | Drawer nav for `<lg` |
| `PageHeader` | `layout/PageHeader.tsx` | Mixed | Page title strip |
| `AuthenticatedLayout` | `layout/AuthenticatedLayout.tsx` | — | `AppShell` + `RouteRoleGuard` |

### 2.2 Shared / cross-cutting

| Component | File | Notes |
|-----------|------|-------|
| `Providers` | `shared/Providers.tsx` | React Query + `AuthProvider` only |
| `RouteRoleGuard` | `shared/RouteRoleGuard.tsx` | Role deep-link guard |
| `ErrorBoundary` | `shared/ErrorBoundary.tsx` | Class boundary; hex styles |

### 2.3 Auth

| Component | File | Notes |
|-----------|------|-------|
| `GoogleSignInButton` | `auth/GoogleSignInButton.tsx` | OAuth entry |
| `MicrosoftSignInButton` | `auth/MicrosoftSignInButton.tsx` | MSAL; hex styles |

### 2.4 UI primitives (`components/ui/`)

| Component | File | Token vs hex | Status |
|-----------|------|--------------|--------|
| `Button` | `ui/Button.tsx` | Mostly tokens + some hex | Active |
| `Input` | `ui/Input.tsx` | Hex-heavy | Active |
| `Textarea` | `ui/Textarea.tsx` | Hex | Active |
| `Select` | `ui/Select.tsx` | Hex | Active |
| `MultiSelect` | `ui/MultiSelect.tsx` | Hex-heavy | Active |
| `FormField` | `ui/FormField.tsx` | Hex | Active |
| `Switch` | `ui/Switch.tsx` | Hex | Active |
| `Tabs` | `ui/Tabs.tsx` | Hex | Active |
| `SegmentedControl` | `ui/SegmentedControl.tsx` | Hex | Active |
| `Avatar` | `ui/Avatar.tsx` | Hex | Active |
| `DatePicker` | `ui/DatePicker.tsx` | Hex | Active |
| `CurrencyInput` | `ui/CurrencyInput.tsx` | Hex | Active |
| `Modal` | `ui/Modal.tsx` | Hex overlays | Active — primary dialog |
| `Drawer` | `ui/Drawer.tsx` | Hex | Active |
| `ConfirmDialog` | `ui/ConfirmDialog.tsx` | Wraps `Modal` | Active |
| `DataTable` | `ui/DataTable.tsx` | Mixed (tokens + hex footer) | Active — see §4 |
| `SectionCard` | `ui/SectionCard.tsx` | Tokens | Active — preferred surface |
| `KpiCard` | `ui/KpiCard.tsx` | Tokens | Active |
| `Sparkline` | `ui/Sparkline.tsx` | **Hardcoded hex/rgba** | Active (dashboard) |
| `StatusBadge` | `ui/StatusBadge.tsx` | **All hex maps** | Active — primary status UI |
| `Skeleton` / `PageSkeleton` / etc. | `ui/Skeleton.tsx` | Hex pulse | Active |
| `EmptyState` | `ui/EmptyState.tsx` | Hex | Active |
| `Stepper` | `ui/Stepper.tsx` | Hex | Active |
| `LoadingAnimation` | `ui/LoadingAnimation.tsx` | Tokens + CSS keyframes | Active |
| `CopyButton` | `ui/CopyButton.tsx` | Hex | Active |
| `AuthenticatedImage` | `ui/AuthenticatedImage.tsx` | — | Active (cookie-aware img) |
| `PaperInvoice` / `InvoicePaperStage` | `ui/PaperInvoice.tsx`, `ui/InvoicePaperStage.tsx` | Paper island | Active |
| Invoice paper system | `ui/invoice-paper/**` | Print hex island | Active — see THEME_AUDIT |
| **`Card`** | `ui/Card.tsx` | Tokens | **Dead — unused** |
| **`Badge`** | `ui/Badge.tsx` | Hex via `getStatusStyle` | **Dead — unused** |
| **`Timeline`** | `ui/Timeline.tsx` | Hex | **Dead — unused** |
| **`ErrorState`** | `ui/ErrorState.tsx` | Hex | **Dead — unused** |

### 2.5 Modals (`components/modals/`)

| Component | File | Consumers | Notes |
|-----------|------|-----------|-------|
| `QuickCreateModal` | `modals/QuickCreateModal.tsx` | **None** | Standalone overlay (not using `Modal`) |
| `SearchCommandModal` | `modals/SearchCommandModal.tsx` | **None** | Command-palette style overlay |

Together with `ui/Modal` (+ `ConfirmDialog` on top of Modal), these form **three modal/overlay patterns** (see §5).

### 2.6 Domain — Projects

| Component | File |
|-----------|------|
| `ProjectDeliveryPanel` | `projects/ProjectDeliveryPanel.tsx` |
| `ProjectFeaturesPanel` | `projects/ProjectFeaturesPanel.tsx` |
| `ProjectFilesPanel` | `projects/ProjectFilesPanel.tsx` |
| `ProjectDocFields` | `projects/ProjectDocFields.tsx` |

### 2.7 Domain — Pipeline / engagement

| Component | File |
|-----------|------|
| `MaintenancePanel` | `pipeline/MaintenancePanel.tsx` |
| `EngagementDocumentsPanel` | `pipeline/EngagementDocumentsPanel.tsx` |
| `EngagementMoneyPanel` | `pipeline/EngagementMoneyPanel.tsx` |
| `EngagementStageStepper` | `pipeline/EngagementStageStepper.tsx` |
| `StageChecklist` | `pipeline/StageChecklist.tsx` |
| Stage shells | `pipeline/stages/StageShell.tsx`, `StageAdvanceBar.tsx`, `types.ts`, `index.ts` |
| Stage views | `StageEnquiry`, `StageDiscovery`, `StageQuotation`, `StageContract`, `StageOnboarding` |

### 2.8 Domain — Invoices / expenses / clients

| Component | File |
|-----------|------|
| `InvoiceEditor` | `invoices/InvoiceEditor.tsx` |
| `ExpenseSectionPage` | `expenses/ExpenseSectionPage.tsx` |
| `RenewalsPanel` | `expenses/RenewalsPanel.tsx` |
| `constants` | `expenses/constants.ts` |
| `ClientFormFields` | `clients/ClientFormFields.tsx` |

### 2.9 Icons (`components/icons/`)

Motion-powered icon wrappers (import `motion/react`):

`a-arrow-up`, `bell`, `check`, `copy`, `download`, `eye`, `file-text`, `go-to-up`, `home`, `logout`, `menu`, `plus`, `printer-check`, `rotate-cw`, `search`, `settings`, `x` + `icons/index.ts`.

Lucide remains the default for most pages; these icons are used selectively (TopBar, nav affordances).

---

## 3. Design-system folder

```
design-system/kr-erp/
├── MASTER.md              # Flat Ops tokens, type, spacing, motion dials
└── pages/
    ├── routing.md
    ├── dashboard.md
    └── pipeline.md
```

| Finding | Detail |
|---------|--------|
| Runtime coupling | Docs only — not imported by app code |
| Alignment | MASTER colors match `@theme` brand/semantic set |
| Gap | Components do not live under `design-system/`; many still bypass tokens with raw hex |

---

## 4. `DataTable` features

`components/ui/DataTable.tsx` — generic client table used across lists (leads, invoices, clients, settings users, etc.).

| Feature | Supported |
|---------|-----------|
| Column `key` / `header` / custom `render` | ✓ |
| Column `sortable` (client sort, asc → desc → clear) | ✓ |
| Column `align` (`left` \| `center` \| `right`) | ✓ |
| Column `width` / `className` | ✓ |
| `rowKey` string key or function | ✓ |
| `onRowClick` | ✓ |
| Loading skeleton rows (`TableRowSkeleton`) | ✓ |
| Empty message | ✓ |
| Client pagination | ✓ |
| Page size selector (5 / 10 / 25 / 50) | ✓ |
| Horizontal scroll wrapper (`min-w-[640px]`) | ✓ |
| Server-side sort / filter / remote pagination | ✗ |
| Row selection / bulk actions | ✗ |
| Column resize / reorder | ✗ |
| Virtualization | ✗ |

Styling: outer shell uses tokens (`bg-surface`, `border-border`); sort icons and pagination footer use **literal hex**.

---

## 5. Animation inventory

| Layer | Mechanism | Where |
|-------|-----------|--------|
| CSS keyframes | `kr-loader-*`, `login-*` in `globals.css` | LoadingAnimation, login page |
| Tailwind utility | `animate-spin`, `animate-pulse`, `animate-in` / fade / slide / zoom | Modals, Drawer, skeletons, buttons |
| Motion library | `motion/react` `useAnimation` | `components/icons/*` |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` in `globals.css` | Global clamp |

Design dial (MASTER): motion **3** — short opacity/transform only; no heavy page transitions.

---

## 6. Duplicated patterns

### 6.1 Four status systems

| # | System | Location | Used? |
|---|--------|----------|-------|
| 1 | `StatusBadge` typed maps (project / invoice / lead / maintenance / email) | `ui/StatusBadge.tsx` | **Yes** — primary |
| 2 | `Badge` + `getStatusStyle()` | `ui/Badge.tsx`, `lib/utils/format.ts` | **No** (Badge unused); palette differs from StatusBadge |
| 3 | Print `STATUS_BADGE` | `ui/invoice-paper/helpers.ts` | **Yes** — invoice paper/PDF chrome only |
| 4 | Ad-hoc / local status chips | e.g. `Timeline` internal colors; page-local pills | Timeline dead; pages still invent one-offs |

**Risk:** Same semantic status (e.g. `paid`, `overdue`) can render different colors/labels depending on surface.

### 6.2 Three modal / overlay patterns

| Pattern | Entry | Behavior |
|---------|-------|----------|
| A. Shared `Modal` | `ui/Modal.tsx` | Focus trap shell; used by forms + `ConfirmDialog` |
| B. Confirm specialization | `ui/ConfirmDialog.tsx` | Thin wrapper over `Modal` (good) |
| C. Custom fixed overlays | `QuickCreateModal`, `SearchCommandModal` | Own backdrop/panel markup; **currently unused** |

Recommendation: keep A+B; delete or wire C before inventing a fourth.

### 6.3 Surface cards

| Preferred | Legacy / unused |
|-----------|-----------------|
| `SectionCard`, `KpiCard`, `.ops-surface` | `Card` (dead) |

---

## 7. Dead components (confirmed unused)

No import sites found outside their own modules:

| Component | File | Recommendation |
|-----------|------|----------------|
| `Card` | `ui/Card.tsx` | Remove or adopt instead of ad-hoc divs |
| `Badge` | `ui/Badge.tsx` | Remove; consolidate into `StatusBadge` |
| `Timeline` | `ui/Timeline.tsx` | Remove (project page uses local `DevelopmentTimeline`) |
| `ErrorState` | `ui/ErrorState.tsx` | Remove or adopt for error.tsx / fetch failures |

Also unused (modals): `QuickCreateModal`, `SearchCommandModal`.

---

## 8. Hex hotspots

Approximate literal `#RRGGBB` / `bg-[#…]` concentration (highest first among app+components):

| Hotspot | Why |
|---------|-----|
| `ui/invoice-paper/InvoiceDocument.tsx` (+ layouts/helpers) | Print fidelity; intentional paper island |
| `app/(dashboard)/settings/page.tsx` | Large single-file settings UI |
| `app/(dashboard)/invoices/[id]/page.tsx` | Detail + actions chrome |
| `ui/StatusBadge.tsx` | Entire status palette as Tailwind arbitrary hex |
| `app/(dashboard)/projects/page.tsx` | List + board chrome |
| `app/(dashboard)/leads/[id]/page.tsx` | Detail forms |
| Login / reset / forgot / set-password | Auth marketing panels |
| `layout/TopBar.tsx`, modals, form controls | Chrome + overlays |
| Dashboard Recharts series | Stroke/fill hardcoding (see THEME_AUDIT) |
| `ui/Sparkline.tsx` | Success/danger strokes as hex |

**Relatively token-clean:** `SectionCard`, `KpiCard`, `Card` (unused), parts of `Button` / `DataTable` body, `AppShell` shell classes.

---

## 9. Component totals (approximate)

| Bucket | Count (files) |
|--------|--------------:|
| `components/ui/*` (excl. deep invoice-paper layouts) | ~35 |
| `components/ui/invoice-paper/**` | ~25 |
| `components/icons/*` | ~18 |
| `components/layout/*` | 6 |
| `components/pipeline/**` | ~15 |
| `components/projects/*` | 4 |
| `components/expenses/*` | 3 |
| `components/modals/*` | 2 |
| `components/auth/*` | 2 |
| `components/shared/*` | 3 |
| `components/clients/*` + `invoices/*` | 2 |
| **Dead UI primitives** | **4** (`Card`, `Badge`, `Timeline`, `ErrorState`) |
| **design-system React components** | **0** |

---

## 10. Related docs

- Page inventory → [`PAGE_INVENTORY.md`](./PAGE_INVENTORY.md)
- Theme / light-dark target → [`THEME_AUDIT.md`](./THEME_AUDIT.md)
