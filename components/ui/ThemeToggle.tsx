'use client';

import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemePreference } from '@/lib/theme/ThemeProvider';

const LABELS: Record<ThemePreference, string> = {
  light: 'Light theme',
  dark: 'Dark theme',
  system: 'System theme',
};

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, cycleTheme } = useTheme();

  const Icon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-bg hover:text-text ${className}`}
      aria-label={`${LABELS[theme]}. Click to change theme.`}
      title={LABELS[theme]}
    >
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
}
