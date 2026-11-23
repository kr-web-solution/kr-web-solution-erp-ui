# KR Workspace ERP/CRM — Table UX Audit

| Field | Value |
|-------|-------|
| **Project** | KR Workspace ERP/CRM (`kr-erp-ui`) |
| **Product** | KR Flat Ops (Next.js 15 + React 19 + Tailwind v4) |
| **Audit date** | 2026-04-23 |
| **Scope** | `DataTable`, list pages, expenses sections, empty/error/loading patterns |
| **Sources** | `components/ui/DataTable.tsx`, list/expense pages, component inventory |

---

## 1. Shared `DataTable` capability

`components/ui/DataTable.tsx` is the primary list primitive (leads, invoices, clients, settings users, etc.).

| Feature | Supported |
|---------|-----------|
| Column `key` / `header` / custom `render` | ✓ |
| Client sort (asc → desc → clear) | ✓ |
| Align / width / className | ✓ |
| `rowKey` + `onRowClick` | ✓ |
| Loading skeleton rows | ✓ |
| Empty message | ✓ |
| **Client** pagination + page size (5 / 10 / 25 / 50) | ✓ |
| Horizontal scroll wrapper (`min-w-[640px]`) | ✓ |
| Server-side sort / filter / remote pagination | ✗ |
| Row selection / bulk actions | ✗ |
| Column resize / reorder / virtualization | ✗ |

Styling: shell largely tokenized (`bg-surface`, `border-border`); session work improved DataTable a11y. Residual hex in sort/footer may still appear in older snapshots — prefer tokens going forward.

---

## 2. Findings

### TBL-001 — No server pagination (High)

| Field | Detail |
|-------|--------|
| **ID** | TBL-001 |
| **Severity** | **High** |
| **Status** | Open |
| **Problem** | Lists fetch / hold full datasets and paginate in the browser only. |
| **Impact** | Memory and first-paint cost grow with record count; sort/filter cannot be authoritative across the full server set. |
| **Direction** | API page/limit (+ total count); wire `DataTable` (or wrapper) to remote mode; keep client mode for small settings tables if desired. |

### TBL-002 — Expenses sections without paging (High)

| Field | Detail |
|-------|--------|
| **ID** | TBL-002 |
| **Severity** | **High** |
| **Status** | Open |
| **Location** | Expenses surfaces (`ExpenseSectionPage` / section routes under `/expenses/*`) |
| **Problem** | Expense category UIs do not use the same client page-size controls as `DataTable` lists (or equivalent paging). |
| **Impact** | Long expense histories render as long scrolls; weaker parity with invoices/clients/leads lists. |
| **Direction** | Adopt `DataTable` paging or shared section list with page size + eventual server paging (aligned with TBL-001). |

### TBL-003 — Invoice list/error silent (High → Fixed)

| Field | Detail |
|-------|--------|
| **ID** | TBL-003 |
| **Severity** | High (was) |
| **Status** | **FIXED** this session |
| **Problem** | Invoice-related error state could fail silently for the operator. |
| **Resolution** | Error surfacing restored / improved with related invoice ARIA work. |

---

## 3. Medium / Low table & list UX

| ID | Severity | Topic | Notes |
|----|----------|-------|-------|
| TBL-004 | Medium | Card grids unpaged | Project (and similar) card/board layouts grow without page windows |
| TBL-005 | Medium | Funnel / lead count bug | Leads funnel count inconsistency (source audit) — data display accuracy |
| TBL-006 | Low | No row selection / bulk | Bulk archive/status not available in shared table |
| TBL-007 | Low | No virtualization | Acceptable until server paging lands; revisit if client lists stay large |
| TBL-008 | Low | EmptyState consistency | Prefer shared `EmptyState` everywhere lists can be empty |

---

## 4. Pattern matrix (expected usage)

| Surface | List pattern | Paging today | Notes |
|---------|--------------|--------------|-------|
| Invoices | `DataTable` | Client | Needs remote (TBL-001); error fixed (TBL-003) |
| Clients | `DataTable` | Client | TBL-001 |
| Leads | `DataTable` + funnel chrome | Client | TBL-001 + TBL-005 |
| Staff | List / table | Client | TBL-001 |
| Settings → People | `DataTable` | Client | Often small — lower urgency |
| Expenses sections | Section lists | **Weak / none** | TBL-002 |
| Projects | Cards / board | Unpaged | TBL-004 |

---

## 5. Acceptance criteria (tables)

- [ ] Remote pagination API contract + UI for primary finance/CRM lists (TBL-001)
- [ ] Expenses sections page consistently (TBL-002)
- [ ] Invoice (and peer) fetch errors always visible — **done** for TBL-003; keep regression tests
- [ ] Lead funnel counts match underlying list filters (TBL-005)
- [ ] Empty / loading / error triad consistent across list pages

---

## 6. Related docs

- Components → [`COMPONENT_INVENTORY.md`](./COMPONENT_INVENTORY.md)
- Performance → [`PERFORMANCE_REPORT.md`](./PERFORMANCE_REPORT.md)
- Master → [`UI_UX_AUDIT_REPORT.md`](./UI_UX_AUDIT_REPORT.md)
- Roadmap → [`IMPROVEMENT_ROADMAP.md`](./IMPROVEMENT_ROADMAP.md)
