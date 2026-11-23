'use client';

import React, { useCallback, useState } from 'react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
};

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void };

/**
 * Promise-based ConfirmDialog for replacing native `window.confirm()`.
 * Render `{dialog}` once in the component tree.
 */
export function useConfirmDialog() {
  const [pending, setPending] = useState<Pending | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setPending({ ...opts, resolve });
    });
  }, []);

  const close = useCallback((ok: boolean) => {
    setPending((cur) => {
      cur?.resolve(ok);
      return null;
    });
  }, []);

  const dialog = (
    <ConfirmDialog
      isOpen={!!pending}
      onClose={() => close(false)}
      onConfirm={() => close(true)}
      title={pending?.title || ''}
      message={pending?.message || ''}
      confirmLabel={pending?.confirmLabel}
      cancelLabel={pending?.cancelLabel}
      variant={pending?.variant ?? 'danger'}
    />
  );

  return { confirm, dialog };
}
