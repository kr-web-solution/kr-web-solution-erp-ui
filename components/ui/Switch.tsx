'use client';

import React from 'react';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  /** Accessible name when no visible `label` is provided. */
  'aria-label'?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className = '',
  id,
  'aria-label': ariaLabel,
}: SwitchProps) {
  return (
    <label
      htmlFor={id}
      className={`inline-flex cursor-pointer items-start gap-3 select-none ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      } ${className}`}
    >
      <div className="relative mt-0.5 inline-flex shrink-0 items-center">
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          aria-checked={checked}
          aria-label={ariaLabel}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <div className="peer h-6 w-11 rounded-full bg-border transition-colors after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-border after:bg-surface after:transition-all after:content-[''] peer-checked:bg-success peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-red-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface" />
      </div>

      {(label || description) && (
        <div className="flex flex-col">
          {label && <span className="text-sm font-semibold text-text">{label}</span>}
          {description && (
            <span className="text-xs leading-normal text-muted">{description}</span>
          )}
        </div>
      )}
    </label>
  );
}
