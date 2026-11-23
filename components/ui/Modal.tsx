'use client';

import React, { useEffect, useId, useRef } from 'react';
import { XIcon } from '@/components/icons';
import { useFocusTrap } from '@/lib/hooks/useFocusTrap';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  zIndex?: number;
  /** Override dialog role (e.g. alertdialog for confirms). */
  role?: 'dialog' | 'alertdialog';
  /** Optional id of the element that describes the dialog. */
  'aria-describedby'?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
  className = '',
  zIndex = 50,
  role = 'dialog',
  'aria-describedby': ariaDescribedBy,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const labelledBy = title ? titleId : undefined;

  useFocusTrap(modalRef, isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl sm:max-w-3xl',
    xl: 'max-w-4xl',
  }[size];

  return (
    <div
      className="fixed inset-0 flex items-end justify-center p-0 backdrop-blur-xs animate-in fade-in duration-150 sm:items-center sm:p-4"
      style={{ zIndex, backgroundColor: 'var(--kr-overlay)' }}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={ariaDescribedBy}
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-xl animate-in slide-in-from-bottom duration-200 sm:max-h-[90vh] sm:rounded-2xl sm:zoom-in-95 sm:slide-in-from-bottom-0 ${sizeClasses} ${className}`}
      >
        {(title || subtitle) && (
          <div className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-4 py-3.5 sm:px-6 sm:py-4">
            <div className="min-w-0 pr-3">
              {title && (
                <h2
                  id={titleId}
                  className="truncate text-base font-bold leading-6 text-text sm:text-[18px] sm:leading-[26px]"
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="shrink-0 cursor-pointer rounded-lg p-2 text-muted transition-colors hover:bg-bg hover:text-text"
            >
              <XIcon size={20} />
            </button>
          </div>
        )}

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">{children}</div>

        {footer && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border bg-bg px-4 py-3 sm:gap-3 sm:px-6 sm:py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
