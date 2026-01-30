'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { MobileNav } from './mobile-nav';
import { AppProvider, useApp } from '@/lib/store';
import { I18nProvider } from '@/lib/i18n';
import { Toaster } from '@/components/ui/sonner';
import { motion } from 'framer-motion';

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const { loadUser, loadBrands, loadBilling } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    loadUser();
    loadBrands();
    loadBilling();
  }, [loadUser, loadBrands, loadBilling]);

  const sidebarWidth = sidebarCollapsed ? 64 : 220;

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar - hidden on mobile */}
      <div className="hidden lg:block">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      </div>

      {/* Desktop layout */}
      <div className="hidden lg:block">
        <motion.div
          initial={false}
          animate={{ marginLeft: mounted ? sidebarWidth : 220 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
        >
          <Topbar />
          <main className="p-4 md:p-6 pb-6">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </main>
        </motion.div>
      </div>

      {/* Mobile layout */}
      <div className="lg:hidden">
        <Topbar />
        <main className="p-4 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <MobileNav />

      <Toaster position="bottom-right" richColors />
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <AppProvider>
        <AppLayoutInner>{children}</AppLayoutInner>
      </AppProvider>
    </I18nProvider>
  );
}
