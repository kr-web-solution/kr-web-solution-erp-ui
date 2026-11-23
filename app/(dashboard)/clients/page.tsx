'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/AuthContext';
import { clientsApi } from '@/lib/api/client';
import { Client, emptyClientForm } from '@/lib/types';
import type { PaginationMeta } from '@/lib/types/common.types';
import { ClientFormFields } from '@/components/clients/ClientFormFields';
import { isPrivileged } from '@/lib/roles';
import {
  Plus,
  RefreshCw,
  Search,
  Mail,
  Eye,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { CopyButton } from '@/components/ui/CopyButton';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { DataTable, Column } from '@/components/ui/DataTable';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { toast } from 'sonner';

export default function ClientsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortBy, setSortBy] = useState<string | null>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Client Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(emptyClientForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete Confirm Dialog
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, pageSize, sortBy, sortOrder]);

  const fetchClients = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await clientsApi.list({
        page,
        page_size: pageSize,
        search: debouncedSearch || undefined,
        sort_by: sortBy || 'name',
        sort_order: sortOrder,
      });
      setClients(res.items);
      setPagination(res.pagination);
    } catch (err: any) {
      setError(err?.message || 'Failed to load client directory.');
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, debouncedSearch, sortBy, sortOrder]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setModalError('Company name is required.');
      return;
    }

    setModalError(null);
    setIsSubmitting(true);
    try {
      await clientsApi.create(formData);
      toast.success(`Client "${formData.name}" added to directory`);
      setIsModalOpen(false);
      setFormData(emptyClientForm());
      fetchClients();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to create client.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;
    try {
      await clientsApi.delete(clientToDelete.id);
      toast.success(`Client "${clientToDelete.name}" deleted`);
      setClientToDelete(null);
      fetchClients();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete client.');
    }
  };

  const totalAccounts = pagination?.total_items ?? clients.length;
  const isFounder = isPrivileged(user?.role);

  // GlobalBank Dense Table Columns (Image 5 style)
  const columns: Column<Client>[] = [
    {
      key: 'name',
      header: 'Company / Client',
      sortable: true,
      render: (row: Client) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="md" />
          <div>
            <Link
              href={`/clients/${row.id}`}
              className="font-bold text-text hover:text-brand-red-500 transition-colors"
            >
              {row.name}
            </Link>
            {row.gstin && (
              <div className="text-[10px] font-mono text-muted mt-0.5">
                GST: {row.gstin}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'primary_contact_name',
      header: 'Primary Contact',
      sortable: true,
      render: (row: Client) => (
        <div>
          <div className="font-semibold text-text">
            {row.primary_contact_name || '—'}
          </div>
          <div className="text-[11px] text-muted flex items-center gap-1.5 mt-0.5">
            <Mail className="w-3 h-3 text-subtle" />
            <span>{row.contact_email || row.email || '—'}</span>
            {(row.contact_email || row.email) && (
              <CopyButton value={row.contact_email || row.email || ''} label="email" />
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (row: Client) => (
        row.phone ? (
          <div className="flex items-center gap-1.5 font-mono text-xs">
            <span>{row.phone}</span>
            <CopyButton value={row.phone} label="phone" />
          </div>
        ) : (
          <span className="text-subtle">—</span>
        )
      ),
    },
    ...(user?.role !== 'worker'
      ? [
          {
            key: 'outstanding' as keyof Client,
            header: 'Outstanding Balance',
            sortable: true,
            render: (row: Client) => {
              const bal = row.outstanding_paise || 0;
              return (
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    bal > 0 ? 'text-danger' : 'text-emerald-700'
                  }`}
                >
                  ₹{(bal / 100).toLocaleString('en-IN')}
                </span>
              );
            },
          },
        ]
      : []),
    {
      key: 'id',
      header: 'Actions',
      align: 'right' as const,
      render: (row: Client) => (
        <div className="flex items-center justify-end gap-1">
          <Link href={`/clients/${row.id}`}>
            <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
              <Eye className="w-3.5 h-3.5 mr-1" />
              <span>Ledger</span>
            </Button>
          </Link>
          {isFounder && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setClientToDelete(row);
              }}
              className="p-1.5 text-subtle hover:text-danger hover:bg-rose-50 rounded-[8px] transition-colors"
              title="Delete client"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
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
              Client Accounts (360°)
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#12141C] text-white">
              {totalAccounts} Accounts
            </span>
          </div>
          <p className="text-sm text-muted mt-1">
            Corporate customer directory, invoicing ledgers, contact points, and billing history.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchClients}
            isLoading={isLoading}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
            className="h-9"
          >
            Refresh
          </Button>

          {isFounder && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setModalError(null);
                setIsModalOpen(true);
              }}
              className="h-9 shadow-sm"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              <span>Add Client</span>
            </Button>
          )}
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full min-w-0 sm:max-w-xl lg:max-w-2xl">
          <Input
            placeholder="Search by company, contact person, or email..."
            leftIcon={<Search className="w-4 h-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="text-xs text-muted">
          Showing <strong className="text-text">{clients.length}</strong> of {totalAccounts}{' '}
          accounts
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 bg-danger-tint border border-rose-200 rounded-[16px] flex items-center justify-between text-xs text-danger">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="danger" size="sm" onClick={fetchClients}>
            Retry
          </Button>
        </div>
      )}

      {/* GlobalBank Data Table */}
      <DataTable
        mode="remote"
        columns={columns}
        data={clients}
        rowKey="id"
        isLoading={isLoading}
        emptyMessage={
          search
            ? 'No clients match your search query.'
            : 'No clients found in directory. Click "Add Client" to create your first customer.'
        }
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
        onRowClick={(row: Client) => router.push(`/clients/${row.id}`)}
      />

      {/* Add Client Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Add New Client"
          subtitle="Register customer company and billing details in KR Workspace."
          size="lg"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleCreateClient}
                isLoading={isSubmitting}
              >
                Create Client
              </Button>
            </div>
          }
        >
          {modalError && (
            <div className="mb-4 p-3 bg-danger-tint border border-rose-200 rounded-[10px] text-xs text-danger">
              {modalError}
            </div>
          )}

          <form onSubmit={handleCreateClient}>
            <ClientFormFields value={formData} onChange={setFormData} />
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Dialog */}
      {clientToDelete && (
        <ConfirmDialog
          isOpen={!!clientToDelete}
          onClose={() => setClientToDelete(null)}
          onConfirm={handleDeleteClient}
          title="Delete Client?"
          message={`Are you sure you want to delete "${clientToDelete.name}"? This action cannot be undone.`}
          confirmLabel="Delete Client"
          variant="danger"
        />
      )}
    </div>
  );
}
