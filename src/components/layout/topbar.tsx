'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  ChevronDown,
  Zap,
  Image,
  FileText,
  Layers,
  Moon,
  Sun,
  Bell,
  BarChart3,
  Monitor,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

type Theme = 'light' | 'dark' | 'system';

export function Topbar() {
  const router = useRouter();
  const { brands, currentBrand, selectBrand, billing, loadBilling, loadBrands } = useApp();
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme>('system');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Get saved theme from localStorage
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    loadBrands();
    loadBilling();
  }, [loadBrands, loadBilling]);

  useEffect(() => {
    if (brands.length > 0 && !currentBrand) {
      selectBrand(brands[0].id);
    }
  }, [brands, currentBrand, selectBrand]);

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');

    if (newTheme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(newTheme);
    }
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
  };

  const getThemeIcon = () => {
    if (!mounted) return <Moon className="h-4 w-4" />;
    switch (theme) {
      case 'light':
        return <Sun className="h-4 w-4" />;
      case 'dark':
        return <Moon className="h-4 w-4" />;
      case 'system':
        return <Monitor className="h-4 w-4" />;
    }
  };

  const getThemeLabel = () => {
    switch (theme) {
      case 'light':
        return 'Светлая';
      case 'dark':
        return 'Тёмная';
      case 'system':
        return 'Системная';
    }
  };

  const usageItems = billing
    ? [
        {
          icon: FileText,
          label: 'Посты',
          used: billing.used.posts,
          limit: billing.limits.posts,
        },
        {
          icon: Image,
          label: 'Визуалы',
          used: billing.used.visuals,
          limit: billing.limits.visuals,
        },
        {
          icon: Layers,
          label: 'Кампании',
          used: billing.used.campaigns,
          limit: billing.limits.campaigns,
        },
      ]
    : [];

  const totalUsagePercent = billing
    ? Math.round(
        ((billing.used.posts / billing.limits.posts +
          billing.used.visuals / billing.limits.visuals +
          billing.used.campaigns / billing.limits.campaigns) /
          3) *
          100
      )
    : 0;

  const hasLowUsage = usageItems.some((item) => (item.used / item.limit) * 100 > 80);

  return (
    <TooltipProvider>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-2 sm:px-4">
        {/* Left side - Brand selector */}
        <div className="flex items-center gap-2 sm:gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 sm:gap-2 min-w-0 sm:min-w-[140px] md:min-w-[160px] justify-between h-8 px-2 sm:px-3"
              >
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Avatar className="h-5 w-5 flex-shrink-0">
                    <AvatarFallback className="text-[10px] bg-foreground text-background">
                      {currentBrand?.name?.charAt(0) || 'B'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline truncate max-w-[80px] md:max-w-[100px] text-sm">
                    {currentBrand?.name || t('selectBrand')}
                  </span>
                </div>
                <ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5 opacity-50 flex-shrink-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px]">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Выберите бренд
              </DropdownMenuLabel>
              {brands.map((brand) => (
                <DropdownMenuItem
                  key={brand.id}
                  onClick={() => selectBrand(brand.id)}
                  className={cn(
                    'cursor-pointer',
                    brand.id === currentBrand?.id && 'bg-secondary'
                  )}
                >
                  <Avatar className="h-5 w-5 mr-2">
                    <AvatarFallback className="text-[10px]">
                      {brand.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate">{brand.name}</span>
                  {brand.memoryStatus === 'processing' && (
                    <Badge variant="secondary" className="ml-auto text-[9px] py-0">
                      {t('processing')}
                    </Badge>
                  )}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => router.push('/app/brands/new')}
                className="cursor-pointer"
              >
                <Plus className="h-4 w-4 mr-2" />
                {t('addBrand')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Center - Usage bars (desktop) */}
        <div className="hidden lg:flex items-center gap-5">
          {usageItems.map((item) => {
            const percentage = (item.used / item.limit) * 100;
            const isLow = percentage > 80;
            const Icon = item.icon;

            return (
              <Tooltip key={item.label}>
                <TooltipTrigger asChild>
                  <motion.div
                    className="flex items-center gap-2 cursor-default"
                    whileHover={{ scale: 1.02 }}
                  >
                    <Icon className={cn('h-3.5 w-3.5', isLow ? 'text-amber-500' : 'text-muted-foreground')} />
                    <div className="w-16">
                      <Progress
                        value={percentage}
                        className={cn('h-1.5', isLow && '[&>div]:bg-amber-500')}
                      />
                    </div>
                    <span className={cn(
                      'text-xs tabular-nums',
                      isLow ? 'text-amber-500 font-medium' : 'text-muted-foreground'
                    )}>
                      {item.used}/{item.limit}
                    </span>
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent>
                  {item.label}: {item.used} / {item.limit}
                  {isLow && ' (заканчивается)'}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Usage dropdown for mobile/tablet */}
          <div className="lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    'h-8 w-8 relative',
                    hasLowUsage && 'text-amber-500'
                  )}
                >
                  <BarChart3 className="h-4 w-4" />
                  {hasLowUsage && (
                    <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-amber-500" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[220px]">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  Использование ресурсов
                </DropdownMenuLabel>
                {usageItems.map((item) => {
                  const percentage = (item.used / item.limit) * 100;
                  const isLow = percentage > 80;
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="px-2 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Icon className={cn('h-3.5 w-3.5', isLow ? 'text-amber-500' : 'text-muted-foreground')} />
                          <span className="text-sm">{item.label}</span>
                        </div>
                        <span className={cn(
                          'text-xs tabular-nums',
                          isLow ? 'text-amber-500 font-medium' : 'text-muted-foreground'
                        )}>
                          {item.used}/{item.limit}
                        </span>
                      </div>
                      <Progress
                        value={percentage}
                        className={cn('h-1.5', isLow && '[&>div]:bg-amber-500')}
                      />
                    </div>
                  );
                })}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/app/billing/topup')} className="cursor-pointer">
                  <Zap className="h-4 w-4 mr-2" />
                  Пополнить
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Top-up button - hidden on very small screens */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="hidden sm:block">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 h-8 text-sm px-2 md:px-3"
              onClick={() => router.push('/app/billing/topup')}
            >
              <Zap className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t('topUp')}</span>
            </Button>
          </motion.div>

          {/* Create button */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              size="sm"
              className="gap-1.5 h-8 text-sm px-2 sm:px-3"
              onClick={() => router.push('/app/inbox')}
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('create')}</span>
            </Button>
          </motion.div>

          {/* Divider and icon buttons */}
          <div className="flex items-center gap-0.5 sm:gap-1 ml-0.5 sm:ml-1 border-l border-border pl-1.5 sm:pl-2">
            {/* Theme toggle dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <motion.div
                    initial={false}
                    animate={{ rotate: theme === 'dark' ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {getThemeIcon()}
                  </motion.div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[160px]">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  Тема оформления
                </DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => handleThemeChange('light')}
                  className={cn('cursor-pointer', theme === 'light' && 'bg-secondary')}
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Светлая
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleThemeChange('dark')}
                  className={cn('cursor-pointer', theme === 'dark' && 'bg-secondary')}
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Тёмная
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleThemeChange('system')}
                  className={cn('cursor-pointer', theme === 'system' && 'bg-secondary')}
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  Системная
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Notifications - hidden on very small screens */}
            <Button variant="ghost" size="icon" className="h-8 w-8 relative hidden xs:flex">
              <Bell className="h-4 w-4" />
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500"
              />
            </Button>

            {/* User menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Avatar className="h-6 w-6 sm:h-7 sm:w-7">
                    <AvatarFallback className="text-[10px] sm:text-xs bg-foreground text-background">
                      A
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[180px]">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">Администратор</p>
                    <p className="text-xs text-muted-foreground">admin@brandlyo.ru</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/app/settings')} className="cursor-pointer">
                  {t('settings')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('/app/billing')} className="cursor-pointer">
                  {t('billing')}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/auth/sign-in')} className="cursor-pointer text-red-500">
                  {t('signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
    </TooltipProvider>
  );
}
