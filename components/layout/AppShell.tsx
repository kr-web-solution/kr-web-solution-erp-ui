'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileNav } from './MobileNav';

const SIDEBAR_COOKIE = 'kr_sidebar_collapsed';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const match = document.cookie.match(/(?:^|; )kr_sidebar_collapsed=([^;]*)/);
    if (match) setSidebarCollapsed(match[1] === 'true');
  }, []);

  const openMobileMenu = useCallback(() => setMobileMenuOpen(true), []);
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      document.cookie = `${SIDEBAR_COOKIE}=${next}; path=/; max-age=31536000`;
      return next;
    });
  }, []);

  return (
    <div className="flex h-[100dvh] w-full max-w-[100vw] overflow-hidden bg-bg text-text">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <Sidebar collapsed={sidebarCollapsed} />

      <MobileNav isOpen={mobileMenuOpen} onClose={closeMobileMenu} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          onOpenMobileMenu={openMobileMenu}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={toggleSidebar}
        />

        <main
          id="main-content"
          className="relative min-h-0 w-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-4 lg:p-5 xl:p-6"
        >
          <div className="w-full min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
