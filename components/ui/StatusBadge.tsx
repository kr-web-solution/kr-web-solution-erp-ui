'use client';

import React from 'react';
import { Check, Clock, AlertCircle } from 'lucide-react';

export type StatusType =
  | 'project'
  | 'invoice'
  | 'lead'
  | 'maintenance'
  | 'email';

export interface StatusBadgeProps {
  type: StatusType;
  status: string;
  isLateFee?: boolean;
  errorTooltip?: string;
  className?: string;
}

interface BadgeConfig {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
}

const PROJECT_STATUS: Record<string, BadgeConfig> = {
  lead: { label: 'Not started', bg: 'bg-neutral', text: 'text-muted', border: 'border-border', dot: 'bg-muted' },
  running: { label: 'Running', bg: 'bg-success-tint', text: 'text-success', border: 'border-success/20', dot: 'bg-success' },
  on_hold: { label: 'On Hold', bg: 'bg-brand-yellow-tint', text: 'text-brand-text-on-yellow', border: 'border-brand-yellow-400/30', dot: 'bg-brand-yellow-400' },
  stopped: { label: 'Stopped', bg: 'bg-danger-tint', text: 'text-danger', border: 'border-danger/20', dot: 'bg-danger' },
  completed: { label: 'Completed', bg: 'bg-info-tint', text: 'text-info', border: 'border-info/20', dot: 'bg-info' },
  active: { label: 'Active', bg: 'bg-success-tint', text: 'text-success', border: 'border-success/20', dot: 'bg-success' },
  lost: { label: 'Lost', bg: 'bg-neutral', text: 'text-muted', border: 'border-border', dot: 'bg-muted' },
  maintenance: { label: 'On AMC', bg: 'bg-brand-yellow-tint', text: 'text-brand-text-on-yellow', border: 'border-brand-yellow-400/30', dot: 'bg-brand-yellow-400' },
};

const INVOICE_STATUS: Record<string, BadgeConfig> = {
  draft: { label: 'Draft', bg: 'bg-neutral', text: 'text-muted', border: 'border-border', dot: 'bg-muted' },
  sent: { label: 'Sent', bg: 'bg-info-tint', text: 'text-info', border: 'border-info/20', dot: 'bg-info' },
  paid: { label: 'Paid', bg: 'bg-success-tint', text: 'text-success', border: 'border-success/20', dot: 'bg-success' },
  overdue: { label: 'Overdue', bg: 'bg-danger-tint', text: 'text-danger', border: 'border-danger/20', dot: 'bg-danger' },
  proof_pending: {
    label: 'Payment proof uploaded',
    bg: 'bg-brand-yellow-tint',
    text: 'text-brand-text-on-yellow',
    border: 'border-brand-yellow-400/30',
    dot: 'bg-brand-yellow-400',
  },
  cancelled: { label: 'Cancelled', bg: 'bg-neutral', text: 'text-muted', border: 'border-border', dot: 'bg-subtle' },
  void: { label: 'Cancelled', bg: 'bg-neutral', text: 'text-muted', border: 'border-border', dot: 'bg-subtle' },
  credit_note: { label: 'Credit note', bg: 'bg-brand-yellow-tint', text: 'text-brand-text-on-yellow', border: 'border-brand-yellow-400/30', dot: 'bg-brand-yellow-400' },
};

const LEAD_STATUS: Record<string, BadgeConfig> = {
  new: { label: 'New', bg: 'bg-info-tint', text: 'text-info', border: 'border-info/20', dot: 'bg-info' },
  contacted: { label: 'Contacted', bg: 'bg-brand-yellow-tint', text: 'text-brand-text-on-yellow', border: 'border-brand-yellow-400/30', dot: 'bg-brand-yellow-400' },
  proposal: { label: 'Proposal', bg: 'bg-violet-tint', text: 'text-violet', border: 'border-violet/20', dot: 'bg-violet' },
  won: { label: 'Won', bg: 'bg-success-tint', text: 'text-success', border: 'border-success/20', dot: 'bg-success' },
  lost: { label: 'Lost', bg: 'bg-neutral', text: 'text-muted', border: 'border-border', dot: 'bg-muted' },
};

const MAINTENANCE_STATUS: Record<string, BadgeConfig> = {
  active: { label: 'Active', bg: 'bg-success-tint', text: 'text-success', border: 'border-success/20', dot: 'bg-success' },
  paused: { label: 'Paused', bg: 'bg-brand-yellow-tint', text: 'text-brand-text-on-yellow', border: 'border-brand-yellow-400/30', dot: 'bg-brand-yellow-400' },
};

export function StatusBadge({
  type,
  status,
  isLateFee = false,
  errorTooltip,
  className = '',
}: StatusBadgeProps) {
  const normStatus = status.toLowerCase().replace(/[\s-]/g, '_');

  if (type === 'email') {
    if (normStatus === 'sent') {
      return (
        <span
          className={`inline-flex items-center gap-1 rounded-full border border-success/20 bg-success-tint px-2 py-0.5 text-xs font-semibold text-success ${className}`}
          title="Email sent successfully"
        >
          <Check className="h-3 w-3 stroke-[2.5]" aria-hidden />
          <span>Email sent</span>
        </span>
      );
    }
    if (normStatus === 'failed') {
      return (
        <span
          className={`inline-flex items-center gap-1 rounded-full border border-danger/20 bg-danger-tint px-2 py-0.5 text-xs font-semibold text-danger ${className}`}
          title={errorTooltip || 'Email could not be sent'}
        >
          <AlertCircle className="h-3 w-3 stroke-[2.5]" aria-hidden />
          <span>Email failed</span>
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-border bg-neutral px-2 py-0.5 text-xs font-semibold text-muted ${className}`}
        title="Email not sent yet"
      >
        <Clock className="h-3 w-3 stroke-[2.5]" aria-hidden />
        <span>Not sent</span>
      </span>
    );
  }

  let config: BadgeConfig | undefined;
  if (type === 'project') config = PROJECT_STATUS[normStatus];
  else if (type === 'invoice') config = INVOICE_STATUS[normStatus];
  else if (type === 'lead') config = LEAD_STATUS[normStatus];
  else if (type === 'maintenance') config = MAINTENANCE_STATUS[normStatus];

  if (!config) {
    config = {
      label: status.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      bg: 'bg-neutral',
      text: 'text-muted',
      border: 'border-border',
      dot: 'bg-muted',
    };
  }

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.bg} ${config.text} ${config.border}`}
      >
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.dot}`} aria-hidden />
        <span>{config.label}</span>
      </span>

      {isLateFee && (
        <span className="inline-flex items-center rounded border border-violet/20 bg-violet-tint px-1.5 py-0.5 text-[10px] font-bold uppercase text-violet">
          Late fee
        </span>
      )}
    </div>
  );
}
