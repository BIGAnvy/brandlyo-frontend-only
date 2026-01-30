'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Sparkles,
  Calendar,
  Inbox,
  MoreHorizontal,
  Building2,
  Megaphone,
  Library,
  BarChart3,
  CreditCard,
  Settings,
  X,
  ChevronUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';

const mainNavItems = [
  { icon: LayoutDashboard, label: 'Главная', href: '/app', gradient: 'from-blue-500 to-cyan-500' },
  { icon: Sparkles, label: 'Контент', href: '/app/workspace', gradient: 'from-violet-500 to-purple-600' },
  { icon: Calendar, label: 'Календарь', href: '/app/calendar', gradient: 'from-emerald-500 to-teal-500' },
  { icon: Inbox, label: 'Входящие', href: '/app/inbox', gradient: 'from-amber-500 to-orange-500' },
];

const moreNavItems = [
  { icon: Building2, label: 'Бренды', href: '/app/brands', gradient: 'from-pink-500 to-rose-500' },
  { icon: Megaphone, label: 'Кампании', href: '/app/campaigns', gradient: 'from-violet-500 to-purple-600' },
  { icon: Library, label: 'Библиотека', href: '/app/library', gradient: 'from-blue-500 to-cyan-500' },
  { icon: BarChart3, label: 'Аналитика', href: '/app/insights', gradient: 'from-emerald-500 to-teal-500' },
  { icon: CreditCard, label: 'Тарифы', href: '/app/billing', gradient: 'from-amber-500 to-orange-500' },
  { icon: Settings, label: 'Настройки', href: '/app/settings', gradient: 'from-zinc-500 to-zinc-600' },
];

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [showMore, setShowMore] = useState(false);
  const [activeItem, setActiveItem] = useState<string | null>(null);

  const isActive = (href: string) => {
    if (href === '/app') return pathname === '/app';
    return pathname.startsWith(href);
  };

  const handleNavClick = useCallback((href: string) => {
    setActiveItem(href);
    // Visual haptic feedback
    setTimeout(() => setActiveItem(null), 150);
    router.push(href);
  }, [router]);

  return (
    <>
      {/* More menu overlay */}
      <AnimatePresence>
        {showMore && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setShowMore(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-20 left-3 right-3 bg-background border border-border rounded-2xl shadow-2xl z-50 lg:hidden overflow-hidden"
            >
              {/* Handle bar indicator */}
              <div className="flex justify-center py-2">
                <div className="w-12 h-1 rounded-full bg-border" />
              </div>

              <div className="px-4 pb-2 flex items-center justify-between">
                <span className="font-semibold text-sm">Навигация</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowMore(false)}
                  className="h-8 w-8 rounded-full"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-3 grid grid-cols-3 gap-2">
                {moreNavItems.map((item, index) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <motion.button
                      key={item.href}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => {
                        handleNavClick(item.href);
                        setShowMore(false);
                      }}
                      className={cn(
                        'flex flex-col items-center gap-2 p-4 rounded-xl transition-all active:scale-95',
                        active
                          ? 'bg-gradient-to-br from-violet-500/15 to-purple-500/15 border border-violet-500/30'
                          : 'hover:bg-secondary active:bg-secondary/80'
                      )}
                    >
                      <div className={cn(
                        'h-10 w-10 rounded-xl flex items-center justify-center transition-all',
                        active
                          ? `bg-gradient-to-br ${item.gradient} shadow-lg`
                          : 'bg-secondary'
                      )}>
                        <Icon className={cn(
                          'h-5 w-5',
                          active ? 'text-white' : 'text-muted-foreground'
                        )} />
                      </div>
                      <span className={cn(
                        'text-xs font-medium',
                        active ? 'text-foreground' : 'text-muted-foreground'
                      )}>
                        {item.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Close hint */}
              <div className="flex justify-center pb-3">
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="flex items-center gap-1 text-xs text-muted-foreground"
                >
                  <ChevronUp className="h-3 w-3" />
                  <span>Смахните вниз чтобы закрыть</span>
                </motion.div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom navigation bar */}
      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border z-30 lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="flex items-center justify-around h-16 px-1">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const isTapped = activeItem === item.href;

            return (
              <motion.button
                key={item.href}
                whileTap={{ scale: 0.85 }}
                onClick={() => handleNavClick(item.href)}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 py-1 px-3 min-w-[56px] rounded-xl transition-all',
                  'active:bg-secondary/50',
                  isTapped && 'bg-secondary/50'
                )}
              >
                {/* Active indicator */}
                <AnimatePresence>
                  {active && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500/10 to-purple-500/10"
                    />
                  )}
                </AnimatePresence>

                <motion.div
                  animate={active ? { y: -2 } : { y: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className={cn(
                    'relative z-10 h-8 w-8 rounded-xl flex items-center justify-center transition-all',
                    active && `bg-gradient-to-br ${item.gradient} shadow-lg shadow-violet-500/20`
                  )}
                >
                  <Icon className={cn(
                    'h-5 w-5 transition-colors',
                    active ? 'text-white' : 'text-muted-foreground'
                  )} />
                </motion.div>

                <motion.span
                  animate={active ? { opacity: 1, y: 0 } : { opacity: 0.7, y: 0 }}
                  className={cn(
                    'relative z-10 text-[10px] font-medium transition-colors',
                    active ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {item.label}
                </motion.span>

                {/* Tap ripple effect */}
                <AnimatePresence>
                  {isTapped && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0.5 }}
                      animate={{ scale: 2, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0 rounded-xl bg-violet-500/30 pointer-events-none"
                    />
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}

          {/* More button */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => setShowMore(true)}
            className={cn(
              'relative flex flex-col items-center justify-center gap-0.5 py-1 px-3 min-w-[56px] rounded-xl transition-all',
              'active:bg-secondary/50',
              showMore && 'bg-secondary/50'
            )}
          >
            <AnimatePresence>
              {showMore && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500/10 to-purple-500/10"
                />
              )}
            </AnimatePresence>

            <motion.div
              animate={showMore ? { y: -2, rotate: 180 } : { y: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={cn(
                'relative z-10 h-8 w-8 rounded-xl flex items-center justify-center transition-all',
                showMore && 'bg-gradient-to-br from-zinc-600 to-zinc-700 shadow-lg'
              )}
            >
              <MoreHorizontal className={cn(
                'h-5 w-5 transition-colors',
                showMore ? 'text-white' : 'text-muted-foreground'
              )} />
            </motion.div>

            <span className={cn(
              'relative z-10 text-[10px] font-medium transition-colors',
              showMore ? 'text-foreground' : 'text-muted-foreground'
            )}>
              Ещё
            </span>
          </motion.button>
        </div>
      </motion.nav>
    </>
  );
}
