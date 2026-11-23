'use client';

import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
  variant?: 'underline' | 'pill';
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  className = '',
  variant = 'underline',
}: TabsProps) {
  if (variant === 'pill') {
    return (
      <div
        role="tablist"
        aria-orientation="horizontal"
        className={`flex items-center gap-1.5 overflow-x-auto pb-1 ${className}`}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-brand-red-500 text-white shadow-xs'
                  : 'border border-border bg-surface text-muted hover:bg-bg hover:text-text'
              }`}
            >
              {tab.icon && <span aria-hidden>{tab.icon}</span>}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] tabular-nums ${
                    isActive ? 'bg-white/20 text-white' : 'bg-bg text-muted'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={`flex items-center gap-4 overflow-x-auto border-b border-border sm:gap-6 ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`group relative flex items-center gap-2 whitespace-nowrap py-3 text-sm font-semibold transition-colors focus-visible:text-brand-red-500 focus-visible:outline-none ${
              isActive ? 'text-brand-red-500' : 'text-muted hover:text-text'
            }`}
          >
            {tab.icon && <span className="shrink-0" aria-hidden>{tab.icon}</span>}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums transition-colors ${
                  isActive
                    ? 'bg-brand-red-tint text-brand-red-500'
                    : 'bg-bg text-muted group-hover:bg-neutral'
                }`}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-t-full bg-brand-red-500" aria-hidden />
            )}
          </button>
        );
      })}
    </div>
  );
}
