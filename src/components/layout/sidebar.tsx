'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Building2,
  Calendar,
  Inbox,
  Megaphone,
  Library,
  BarChart3,
  CreditCard,
  Settings,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/lib/i18n';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useI18n();

  const navigation = [
    { name: t('dashboard'), href: '/app', icon: LayoutDashboard },
    { name: 'Рабочее пространство', href: '/app/workspace', icon: Sparkles },
    { name: t('brands'), href: '/app/brands', icon: Building2 },
    { name: t('calendar'), href: '/app/calendar', icon: Calendar },
    { name: t('inbox'), href: '/app/inbox', icon: Inbox },
    { name: t('campaigns'), href: '/app/campaigns', icon: Megaphone },
    { name: t('library'), href: '/app/library', icon: Library },
    { name: t('insights'), href: '/app/insights', icon: BarChart3 },
  ];

  const bottomNavigation = [
    { name: t('billing'), href: '/app/billing', icon: CreditCard },
    { name: t('settings'), href: '/app/settings', icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === '/app') return pathname === '/app';
    return pathname.startsWith(href);
  };

  const sidebarWidth = collapsed ? 64 : 220;

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={false}
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="fixed left-0 top-0 z-40 h-screen border-r border-border bg-background"
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className={cn(
            'flex h-14 items-center border-b border-border px-3',
            collapsed ? 'justify-center' : 'justify-between'
          )}>
            <Link href="/app" className="flex items-center gap-2">
              <motion.div
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Sparkles className="h-4 w-4 text-background" />
              </motion.div>
              <AnimatePresence mode="wait">
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="text-base font-semibold tracking-tight"
                  >
                    Brandlyo
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={onToggle}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-0.5 p-2">
            {navigation.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;

              return collapsed ? (
                <Tooltip key={item.name}>
                  <TooltipTrigger asChild>
                    <Link href={item.href}>
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          variant={active ? 'secondary' : 'ghost'}
                          size="icon"
                          className={cn(
                            'w-full h-9 mb-0.5',
                            active && 'bg-secondary'
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="font-medium">
                    {item.name}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Link key={item.name} href={item.href}>
                  <motion.div
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                  >
                    <Button
                      variant={active ? 'secondary' : 'ghost'}
                      className={cn(
                        'w-full justify-start gap-2.5 h-9 mb-0.5 text-sm',
                        active && 'bg-secondary font-medium'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="truncate">{item.name}</span>
                    </Button>
                  </motion.div>
                </Link>
              );
            })}
          </nav>

          {/* Bottom Navigation */}
          <div className="border-t border-border p-2 space-y-0.5">
            {bottomNavigation.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;

              return collapsed ? (
                <Tooltip key={item.name}>
                  <TooltipTrigger asChild>
                    <Link href={item.href}>
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          variant={active ? 'secondary' : 'ghost'}
                          size="icon"
                          className={cn(
                            'w-full h-9 mb-0.5',
                            active && 'bg-secondary'
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="font-medium">
                    {item.name}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Link key={item.name} href={item.href}>
                  <motion.div
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                  >
                    <Button
                      variant={active ? 'secondary' : 'ghost'}
                      className={cn(
                        'w-full justify-start gap-2.5 h-9 mb-0.5 text-sm',
                        active && 'bg-secondary font-medium'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="truncate">{item.name}</span>
                    </Button>
                  </motion.div>
                </Link>
              );
            })}

            {/* Collapse toggle (when collapsed) */}
            {collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-full h-9 mt-1"
                  onClick={onToggle}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
