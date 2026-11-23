'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth/AuthContext';
import { invoicesApi, type InvoiceMoneyTotals } from '@/lib/api/client';
import { Invoice, RecurringInvoice } from '@/lib/types';
import type { PaginationMeta } from '@/lib/types/common.types';
import { isPrivileged } from '@/lib/roles';
import {
  FileText,
  Plus,
  RefreshCw,
  Search,
  Download,
  Clock,
  IndianRupee,
  Eye,
  Check,
  AlertTriangle,
  Building2,
  Trash2,
  Pencil,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Tabs } from '@/components/ui/Tabs';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { canSoftEditInvoice, invoiceTypeLabel } from '@/lib/invoices/labels';
import { useConfirmDialog } from '@/lib/hooks/useConfirmDialog';
import { toast } from 'sonner';

const EMPTY_COUNTS: Record<string, number> = {
  all: 0,
  draft: 0,
  sent: 0,
  paid: 0,
  overdue: 0,
};

export default function InvoicesListPage() {
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <InvoicesListInner />
    </Suspense>
  );
}

function InvoicesListInner() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const [topTab, setTopTab] = useState<'invoices' | 'recurring'>('invoices');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [recurringList, setRecurringList] = useState<RecurringInvoice[]>([]);
  const [statusTab, setStatusTab] = useState(() => searchParams.get('status') || 'all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortBy, setSortBy] = useState<string | null>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>(EMPTY_COUNTS);
  const [moneyTotals, setMoneyTotals] = useState<InvoiceMoneyTotals>({
    billed_paise: 0,
    paid_paise: 0,
    unpaid_paise: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [statusTab, debouncedSearch, pageSize, sortBy, sortOrder]);

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [invRes, recurring] = await Promise.all([
        invoicesApi.list({
          status: statusTab === 'all' ? undefined : statusTab,
          page,
          page_size: pageSize,
          search: debouncedSearch || undefined,
          sort_by: sortBy || 'created_at',
          sort_order: sortOrder,
          include_counts: true,
        }),
        isPrivileged(user?.role)
          ? invoicesApi.listRecurring().catch(() => [])
          : Promise.resolve([]),
      ]);
      setInvoices(invRes.items);
      setPagination(invRes.pagination);
      if (invRes.status_counts) {
        setStatusCounts({ ...EMPTY_COUNTS, ...invRes.status_counts });
      }
      if (invRes.money_totals) {
        setMoneyTotals(invRes.money_totals);
      }
      setRecurringList(recurring);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch invoices.');
    } finally {
      setIsLoading(false);
    }
  }, [user?.role, statusTab, page, pageSize, debouncedSearch, sortBy, sortOrder]);

  useEffect(() => {
    if (!user?.role) return;
    fetchInvoices();
  }, [user?.role, fetchInvoices]);

  const handleMarkPaid = async (id: string, e: React.MouseEvent, hasProof?: boolean) => {
    e.stopPropagation();
    try {
      if (hasProof) {
        await invoicesApi.verifyPayment(id);
        toast.success('Payment verified — paid receipt emailed');
      } else {
        await invoicesApi.markPaid(id);
        toast.success('Invoice marked as paid');
      }
      fetchInvoices();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to mark invoice as paid');
    }
  };

  const handleToggleRecurring = async (plan: RecurringInvoice) => {
    try {
      await invoicesApi.updateRecurring(plan.id, { active: !plan.active });
      toast.success(`Plan ${!plan.active ? 'activated' : 'paused'}`);
      fetchInvoices();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update plan status');
    }
  };

  const handleDeleteRecurring = async (id: string) => {
    const ok = await confirm({
      title: 'Delete recurring schedule?',
      message:
        'Are you sure you want to delete this recurring maintenance schedule?',
      confirmLabel: 'Delete schedule',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      await invoicesApi.deleteRecurring(id);
      toast.success('Recurring plan deleted');
      fetchInvoices();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete plan');
    }
  };

  const deleteBlockedMsg =
    'You can only delete the latest invoice in this number series. If you still need to stop this one, cancel it — the number and details stay frozen — then create a new invoice with the same details.';

  const handleDeleteInvoice = async (row: Invoice, e: React.MouseEvent) => {
    e.stopPropagation();
    if (row.can_delete !== true) {
      toast.error(deleteBlockedMsg);
      return;
    }
    const ok = await confirm({
      title: 'Delete invoice?',
      message: 'Delete this invoice permanently? This cannot be undone.',
      confirmLabel: 'Delete invoice',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      await invoicesApi.delete(row.id);
      toast.success('Invoice deleted');
      fetchInvoices();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete invoice');
    }
  };

  const tabCounts = statusCounts;
  const totalBilledPaise = moneyTotals.billed_paise;
  const totalPaidPaise = moneyTotals.paid_paise;
  const totalUnpaidPaise = moneyTotals.unpaid_paise;
  const overdueCount = statusCounts.overdue || 0;
  const totalAll = statusCounts.all || pagination?.total_items || 0;

  const isFounder = isPrivileged(user?.role);

  // Invoice Columns
  const invoiceColumns: Column<Invoice>[] = [
    {
      key: 'invoice_number',
      header: 'Invoice & Period',
      sortable: true,
      render: (row: Invoice) => (
        <div>
          <Link
            href={`/invoices/${row.id}`}
            className="font-bold text-text hover:text-brand-red-500 transition-colors"
          >
            {row.invoice_number}
          </Link>
          <div className="text-[11px] text-muted mt-0.5 flex items-center gap-1.5">
            {row.period_key ? (
              <span className="font-mono bg-slate-100 px-1.5 py-0.2 rounded text-slate-700">
                {row.period_key}
              </span>
            ) : (
              <span>Standard Billing</span>
            )}
            {invoiceTypeLabel(row.invoice_type) && (
              <span
                className={
                  row.invoice_type === 'late_fee'
                    ? 'text-danger font-semibold'
                    : 'text-muted font-medium'
                }
              >
                · {invoiceTypeLabel(row.invoice_type)}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'client_name',
      header: 'Customer',
      sortable: true,
      render: (row: Invoice) => (
        <div>
          <div className="font-semibold text-text">{row.client_name || 'Client'}</div>
          {row.project_name && (
            <div className="text-[11px] text-muted truncate max-w-xs">
              {row.project_name}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'due_date',
      header: 'Due Date',
      sortable: true,
      render: (row: Invoice) => {
        const d = new Date(row.due_date);
        const isPast = d < new Date() && row.status !== 'paid';
        return (
          <div>
            <div className={`font-mono text-xs ${isPast ? 'text-danger font-bold' : 'text-text'}`}>
              {d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
            <div className="text-[10px] text-subtle">
              Issued {new Date(row.issue_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
            </div>
          </div>
        );
      },
    },
    {
      key: 'total_paise',
      header: 'Amount',
      sortable: true,
      render: (row: Invoice) => (
        <span className="font-mono text-xs font-bold text-text tabular-nums">
          ₹{((row.total_paise || 0) / 100).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row: Invoice) => <StatusBadge status={row.status} type="invoice" />,
    },
    {
      key: 'email_status',
      header: 'Email Delivery',
      render: (row: Invoice) => {
        const status = row.email_status || 'pending';
        if (status === 'sent') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <Check className="w-3 h-3 stroke-[3]" />
              <span>Delivered</span>
            </span>
          );
        }
        if (status === 'failed') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-danger bg-danger-tint px-2 py-0.5 rounded-full border border-rose-200">
              <AlertTriangle className="w-3 h-3" />
              <span>Failed</span>
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
            <Clock className="w-3 h-3" />
            <span>Pending</span>
          </span>
        );
      },
    },
    {
      key: 'id',
      header: 'Actions',
      align: 'right' as const,
      render: (row: Invoice) => (
        <div className="flex items-center justify-end gap-1">
          {row.status !== 'paid' && row.status !== 'cancelled' && row.status !== 'void' && isFounder && (
            <Button
              variant="secondary"
              size="sm"
              onClick={(e) => handleMarkPaid(row.id, e, Boolean(row.has_payment_proof))}
              className="h-8 px-2 text-xs"
              title={row.has_payment_proof ? 'Verified and Paid' : 'Mark as Paid'}
            >
              <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              <span>{row.has_payment_proof ? 'Verify' : 'Paid'}</span>
            </Button>
          )}

          {isFounder && canSoftEditInvoice(row) && (
            <Link href={`/invoices/${row.id}/edit`} onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                className="h-8 w-8 min-h-10 min-w-10 text-xs sm:min-h-8 sm:min-w-8"
                title={row.document_locked ? 'Adjust notes / due date' : 'Edit invoice'}
                aria-label={row.document_locked ? 'Adjust notes / due date' : 'Edit invoice'}
                icon={<Pencil className="w-3.5 h-3.5" />}
              />
            </Link>
          )}

          <a
            href={invoicesApi.downloadPdfUrl(row.id)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              className="h-8 w-8 min-h-10 min-w-10 text-xs sm:min-h-8 sm:min-w-8"
              title="Download PDF"
              aria-label="Download PDF"
              icon={<Download className="w-3.5 h-3.5" />}
            />
          </a>

          <Link href={`/invoices/${row.id}`} onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              className="h-8 w-8 min-h-10 min-w-10 text-xs sm:min-h-8 sm:min-w-8"
              aria-label="View invoice"
              title="View invoice"
              icon={<Eye className="w-3.5 h-3.5" />}
            />
          </Link>

          {row.status !== 'paid' &&
            row.status !== 'cancelled' &&
            row.status !== 'void' &&
            isFounder && (
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                className={`h-8 w-8 min-h-10 min-w-10 text-xs sm:min-h-8 sm:min-w-8 ${
                  row.can_delete === true ? 'text-danger' : 'text-subtle'
                }`}
                title={
                  row.can_delete === true
                    ? 'Delete invoice'
                    : 'Cannot delete — cancel this invoice instead, then create a new one'
                }
                aria-label={
                  row.can_delete === true
                    ? 'Delete invoice'
                    : 'Cannot delete — cancel this invoice instead'
                }
                onClick={(e) => handleDeleteInvoice(row, e)}
                icon={
                  <Trash2
                    className={`w-3.5 h-3.5 ${row.can_delete === true ? '' : 'opacity-40'}`}
                  />
                }
              />
            )}
        </div>
      ),
    },
  ];

  // Recurring Plan Columns
  const recurringColumns: Column<RecurringInvoice>[] = [
    {
      key: 'project_name',
      header: 'Project & Client',
      sortable: true,
      render: (row: RecurringInvoice) => (
        <div>
          <div className="font-bold text-text">{row.project_name || 'Project'}</div>
          <div className="text-xs text-muted flex items-center gap-1 mt-0.5">
            <Building2 className="w-3.5 h-3.5 text-subtle" />
            <span>{row.client_name || 'Client'}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'amount_paise',
      header: 'Monthly Fee',
      sortable: true,
      render: (row: RecurringInvoice) => (
        <span className="font-mono text-xs font-bold text-text">
          ₹{((row.amount_paise || 0) / 100).toLocaleString('en-IN')}/mo
        </span>
      ),
    },
    {
      key: 'send_day',
      header: 'Send Day',
      render: (row: RecurringInvoice) => (
        <span className="text-xs text-text">
          {row.send_day}th of every month
        </span>
      ),
    },
    {
      key: 'due_after_days',
      header: 'Terms',
      render: (row: RecurringInvoice) => (
        <span className="text-xs text-muted">
          Due in {row.due_after_days}d · Remind every {row.reminder_every_days}d
        </span>
      ),
    },
    {
      key: 'active',
      header: 'Status',
      render: (row: RecurringInvoice) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={row.active}
            onChange={() => handleToggleRecurring(row)}
            aria-label={
              row.active
                ? `Pause recurring plan ${row.id}`
                : `Activate recurring plan ${row.id}`
            }
          />
          <span
            className={`text-xs font-semibold ${
              row.active ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            {row.active ? 'Active' : 'Paused'}
          </span>
        </div>
      ),
    },
    {
      key: 'id',
      header: 'Actions',
      align: 'right' as const,
      render: (row: RecurringInvoice) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => handleDeleteRecurring(row.id)}
            className="p-1.5 text-subtle hover:text-danger hover:bg-rose-50 rounded-[8px] transition-colors"
            title="Delete plan"
            aria-label="Delete recurring plan"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-bold text-text tracking-[-0.02em] font-heading">
              Invoices &amp; Receivables
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#12141C] text-white">
              {totalAll} Total
            </span>
          </div>
          <p className="text-sm text-muted mt-1">
            GST compliant invoicing, automated monthly maintenance generation, and receivables ledger.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchInvoices}
            isLoading={isLoading}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
            className="h-9"
          >
            Refresh
          </Button>

          {isFounder && (
            <Link href="/invoices/new">
              <Button variant="primary" size="sm" className="h-9 shadow-sm">
                <Plus className="w-4 h-4 mr-1.5" />
                <span>Issue Invoice</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* 4 Nexora Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard
          label="Total Billed"
          value={`₹${(totalBilledPaise / 100).toLocaleString('en-IN')}`}
          variant="blue"
          icon={<FileText className="w-5 h-5" />}
          caption="Gross invoicing volume"
        />

        <KpiCard
          label="Collected Inflow"
          value={`₹${(totalPaidPaise / 100).toLocaleString('en-IN')}`}
          variant="green"
          icon={<IndianRupee className="w-5 h-5" />}
          caption="Paid & cleared invoices"
        />

        <KpiCard
          label="Unpaid Receivables"
          value={`₹${(totalUnpaidPaise / 100).toLocaleString('en-IN')}`}
          variant="yellow"
          icon={<Clock className="w-5 h-5" />}
          caption="Awaiting client settlement"
        />

        <KpiCard
          label="Overdue Risk"
          value={overdueCount}
          variant={overdueCount > 0 ? 'crimson' : 'green'}
          icon={<AlertTriangle className="w-5 h-5" />}
          caption={overdueCount > 0 ? 'Immediate action required' : 'Zero overdue payments'}
          href="/invoices?status=overdue"
        />
      </div>

      {/* Top Level Mode Tabs: Invoices vs Maintenance Plans */}
      <div className="border-b border-border flex items-center justify-between gap-4 pb-2">
        <Tabs
          tabs={[
            { id: 'invoices', label: 'All Invoices', count: totalAll },
            ...(isFounder
              ? [{ id: 'recurring', label: 'Recurring Maintenance Plans', count: recurringList.length }]
              : []),
          ]}
          activeTab={topTab}
          onChange={(id) => setTopTab(id as any)}
        />
      </div>

      {topTab === 'invoices' ? (
        <div className="space-y-4">
          {/* Sub Status Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Tabs
              tabs={[
                { id: 'all', label: 'All', count: tabCounts.all },
                { id: 'draft', label: 'Draft', count: tabCounts.draft },
                { id: 'sent', label: 'Sent', count: tabCounts.sent },
                { id: 'paid', label: 'Paid', count: tabCounts.paid },
                { id: 'overdue', label: 'Overdue', count: tabCounts.overdue },
              ]}
              activeTab={statusTab}
              onChange={setStatusTab}
            />

            <div className="w-full min-w-0 sm:w-72 lg:w-80">
              <Input
                placeholder="Search invoice #, client..."
                aria-label="Search invoices"
                leftIcon={<Search className="w-4 h-4" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center justify-between rounded-[16px] border border-danger/20 bg-danger-tint p-4 text-xs text-danger">
              <span>{error}</span>
              <Button variant="danger" size="sm" onClick={fetchInvoices}>
                Retry
              </Button>
            </div>
          )}

          {/* Table */}
          <DataTable
            mode="remote"
            columns={invoiceColumns}
            data={invoices}
            rowKey="id"
            isLoading={isLoading}
            emptyMessage="No invoices found matching current filter."
            page={pagination?.page ?? page}
            pageSize={pageSize}
            totalItems={pagination?.total_items ?? 0}
            totalPages={pagination?.total_pages ?? 1}
            sortKey={sortBy}
            sortOrder={sortOrder}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            onSortChange={(key, order) => {
              setSortBy(key);
              setSortOrder(order);
              setPage(1);
            }}
            onRowClick={(row: Invoice) => router.push(`/invoices/${row.id}`)}
          />
        </div>
      ) : (
        /* RECURRING PLANS TAB */
        <div className="space-y-4">
          <DataTable
            columns={recurringColumns}
            data={recurringList}
            rowKey="id"
            isLoading={isLoading}
            emptyMessage="No recurring maintenance schedules configured. Create a project with maintenance billing enabled."
          />
        </div>
      )}
      {confirmDialog}
    </div>
  );
}
