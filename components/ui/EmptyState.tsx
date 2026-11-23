'use client';

import React from 'react';
import { FolderOpen } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  className?: string;
}

export function EmptyState({
  title,
  subtitle,
  icon,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center ${className}`}
    >
      <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-bg text-subtle shadow-2xs">
        {icon || <FolderOpen className="h-6 w-6 stroke-[1.75]" aria-hidden />}
      </div>
      <h3 className="text-sm font-bold text-text">{title}</h3>
      {subtitle && (
        <p className="mt-1 max-w-sm text-xs leading-normal text-muted">{subtitle}</p>
      )}
      {action && (
        <div className="mt-4">
          <Button
            variant="primary"
            size="sm"
            onClick={action.onClick}
            icon={action.icon}
          >
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
}
