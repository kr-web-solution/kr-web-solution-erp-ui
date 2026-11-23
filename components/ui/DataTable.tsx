'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronUp, ChevronsUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { TableRowSkeleton } from './Skeleton';

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  render?: (row: T, index: number) => React.ReactNode;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  className?: string;
  width?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: keyof T | ((row: T) => string);
  onRowClick?: (row: T) => void;
  isLoading?: boolean;
  emptyMessage?: string;
  pageSize?: number;
  className?: string;
  /** Client (default) slices locally; remote defers paging/sort to the parent. */
  mode?: 'client' | 'remote';
  page?: number;
  totalItems?: number;
  totalPages?: number;
  sortKey?: string | null;
  sortOrder?: 'asc' | 'desc';
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSortChange?: (sortKey: string | null, sortOrder: 'asc' | 'desc') => void;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data = [],
  rowKey,
  onRowClick,
  isLoading = false,
  emptyMessage = 'No records found',
  pageSize: initialPageSize = 10,
  className = '',
  mode = 'client',
  page: controlledPage,
  totalItems: controlledTotalItems,
  totalPages: controlledTotalPages,
  sortKey: controlledSortKey,
  sortOrder: controlledSortOrder,
  onPageChange,
  onPageSizeChange,
  onSortChange,
}: DataTableProps<T>) {
  const isRemote = mode === 'remote';
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    if (!isRemote) setPageSize(initialPageSize);
  }, [initialPageSize, isRemote]);

  const activePage = isRemote ? controlledPage ?? 1 : currentPage;
  const activePageSize = isRemote ? initialPageSize : pageSize;
  const activeSortKey = isRemote ? controlledSortKey ?? null : sortKey;
  const activeSortOrder = isRemote ? controlledSortOrder ?? 'asc' : sortOrder;

  const handleSort = (key: string) => {
    let nextKey: string | null = key;
    let nextOrder: 'asc' | 'desc' = 'asc';
    if (activeSortKey === key) {
      if (activeSortOrder === 'asc') {
        nextOrder = 'desc';
      } else {
        nextKey = null;
        nextOrder = 'asc';
      }
    }
    if (isRemote) {
      onSortChange?.(nextKey, nextOrder);
      return;
    }
    setSortKey(nextKey);
    setSortOrder(nextOrder);
  };

  const sortedData = useMemo(() => {
    if (isRemote || !activeSortKey) return data;
    return [...data].sort((a, b) => {
      const valA = a[activeSortKey];
      const valB = b[activeSortKey];
      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;
      if (typeof valA === 'number' && typeof valB === 'number') {
        return activeSortOrder === 'asc' ? valA - valB : valB - valA;
      }
      return activeSortOrder === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [data, activeSortKey, activeSortOrder, isRemote]);

  const totalItems = isRemote
    ? controlledTotalItems ?? data.length
    : sortedData.length;
  const totalPages = isRemote
    ? controlledTotalPages ??
      (Math.ceil(totalItems / activePageSize) || 1)
    : Math.ceil(sortedData.length / activePageSize) || 1;

  useEffect(() => {
    if (isRemote) return;
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages, isRemote]);

  const paginatedData = useMemo(() => {
    if (isRemote) return data;
    const start = (activePage - 1) * activePageSize;
    return sortedData.slice(start, start + activePageSize);
  }, [sortedData, activePage, activePageSize, isRemote, data]);

  const getRowId = (row: T): string => {
    if (typeof rowKey === 'function') return rowKey(row);
    return String(row[rowKey]);
  };

  const goToPage = (next: number) => {
    if (isRemote) {
      onPageChange?.(next);
      return;
    }
    setCurrentPage(next);
  };

  const changePageSize = (size: number) => {
    if (isRemote) {
      onPageSizeChange?.(size);
      return;
    }
    setPageSize(size);
    setCurrentPage(1);
  };

  const rangeStart = totalItems === 0 ? 0 : (activePage - 1) * activePageSize + 1;
  const rangeEnd = Math.min(activePage * activePageSize, totalItems);

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      <div className="-mx-px overflow-x-auto overscroll-x-contain">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-border bg-bg text-[11px] font-semibold uppercase tracking-wider text-muted">
              {columns.map((col) => {
                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                      ? 'text-center'
                      : 'text-left';

                return (
                  <th
                    key={col.key}
                    style={{ width: col.width }}
                    scope="col"
                    className={`px-3.5 py-2.5 ${alignClass} ${col.className || ''}`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        aria-sort={
                          activeSortKey === col.key
                            ? activeSortOrder === 'asc'
                              ? 'ascending'
                              : 'descending'
                            : 'none'
                        }
                        className="inline-flex items-center gap-1.5 font-semibold transition-colors hover:text-text"
                      >
                        <span>{col.header}</span>
                        {activeSortKey === col.key ? (
                          activeSortOrder === 'asc' ? (
                            <ChevronUp className="h-3.5 w-3.5 text-brand-red-500" aria-hidden />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-brand-red-500" aria-hidden />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-subtle" aria-hidden />
                        )}
                      </button>
                    ) : (
                      <span>{col.header}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-border text-xs text-text">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <TableRowSkeleton key={i} cols={columns.length} />
              ))
            ) : paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-3.5 py-10 text-center text-xs text-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={getRowId(row)}
                  onClick={() => onRowClick?.(row)}
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onRowClick(row);
                          }
                        }
                      : undefined
                  }
                  tabIndex={onRowClick ? 0 : undefined}
                  className={`h-11 transition-colors duration-150 hover:bg-bg ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns.map((col) => {
                    const alignClass =
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left';

                    return (
                      <td
                        key={col.key}
                        className={`px-3.5 py-2.5 ${alignClass} ${col.className || ''}`}
                      >
                        {col.render
                          ? col.render(row, idx)
                          : String(row[col.key] ?? '—')}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && totalItems > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-3 py-3 text-xs text-muted sm:px-5 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden sm:inline">Rows per page:</span>
            <select
              value={activePageSize}
              onChange={(e) => changePageSize(Number(e.target.value))}
              aria-label="Rows per page"
              className="rounded-[6px] border border-border bg-surface px-2 py-1 font-medium text-text focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="hidden text-subtle sm:inline">|</span>
            <span>
              {rangeStart}–{rangeEnd} of {totalItems}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activePage <= 1}
              onClick={() => goToPage(activePage - 1)}
              className="rounded-[8px] border border-border p-1.5 transition-colors hover:bg-bg disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-semibold text-text">
              Page {activePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={activePage >= totalPages}
              onClick={() => goToPage(activePage + 1)}
              className="rounded-[8px] border border-border p-1.5 transition-colors hover:bg-bg disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
