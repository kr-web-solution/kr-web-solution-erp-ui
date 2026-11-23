'use client';

import React, { useId } from 'react';

export interface FormFieldProps {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  label,
  required = false,
  hint,
  error,
  id,
  className = '',
  children,
}: FormFieldProps) {
  const autoId = useId();
  const fieldId = id || autoId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  const control = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        id: (children as React.ReactElement<{ id?: string }>).props.id || fieldId,
        'aria-describedby':
          [error ? errorId : null, hint && !error ? hintId : null]
            .filter(Boolean)
            .join(' ') || undefined,
        'aria-invalid': error ? true : undefined,
        error: (children as React.ReactElement<{ error?: string }>).props.error ?? error,
      })
    : children;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="block text-xs font-semibold text-text">
          {label}
          {required && <span className="ml-0.5 text-brand-red-500">*</span>}
        </label>
      )}
      {control}
      {hint && !error && (
        <p id={hintId} className="text-[12px] leading-normal text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-[12px] font-medium leading-normal text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
