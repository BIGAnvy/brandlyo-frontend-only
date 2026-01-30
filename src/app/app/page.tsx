'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  TrendingUp,
  FileText,
  Image,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Zap,
  Plus,
  Lightbulb,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { tasksApi, insightsApi } from '@/lib/mock-api';
import type { Task, InsightsSummary } from '@/lib/types';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { HoverCard, StaggerList, StaggerItem } from '@/components/ui/motion';
import { OnboardingHint, WelcomeModal } from '@/components/ui/onboarding-hint';
import { StatsCardSkeleton, TaskListSkeleton } from '@/components/ui/loading-state';

export default function DashboardPage() {
  const router = useRouter();
  const { currentBrand, billing, loadTasks, tasks } = useApp();
  const { t } = useI18n();
  const [weeklyTasks, setWeeklyTasks] = useState<Task[]>([]);
  const [insights, setInsights] = useState<InsightsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    // Check if first visit
    const hasVisited = localStorage.getItem('hasVisitedDashboard');
    if (!hasVisited) {
      setShowWelcome(true);
      localStorage.setItem('hasVisitedDashboard', 'true');
    }
  }, []);

  useEffect(() => {
    async function loadData() {
      if (!currentBrand) return;
      setIsLoading(true);
      try {
        const [tasksData, insightsData] = await Promise.all([
          tasksApi.getAll(currentBrand.id),
          insightsApi.getSummary(currentBrand.id),
        ]);
        setWeeklyTasks(tasksData.filter(t => {
          const taskDate = new Date(t.dateTime);
          const now = new Date();
          const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          return taskDate >= now && taskDate <= weekFromNow;
        }));
        setInsights(insightsData);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [currentBrand]);

  const pendingApprovals = tasks.filter(t => t.status === 'needs_approval').length;
  const errorsCount = tasks.filter(t => t.status === 'error').length;

  const usageStats = billing ? [
    { label: 'Посты', used: billing.used.posts, limit: billing.limits.posts, icon: FileText, color: 'emerald' },
    { label: 'Визуалы', used: billing.used.visuals, limit: billing.limits.visuals, icon: Image, color: 'sky' },
    { label: 'Кампании', used: billing.used.campaigns, limit: billing.limits.campaigns, icon: Layers, color: 'violet' },
  ] : [];

  const quickActions = [
    { label: t('generateWeekly'), icon: Sparkles, href: '/app/inbox', primary: true },
    { label: t('createCampaign'), icon: Plus, href: '/app/campaigns/new' },
    { label: t('viewCalendar'), icon: Calendar, href: '/app/calendar' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome modal for first-time users */}
      <AnimatePresence>
        {showWelcome && (
          <WelcomeModal
            userName={currentBrand?.name}
            onClose={() => setShowWelcome(false)}
            onGetStarted={() => {
              setShowWelcome(false);
              router.push('/app/workspace');
            }}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('dashboard')}</h1>
          <p className="text-muted-foreground">
            {t('welcomeBack')}! {t('whatsHappening')} {currentBrand?.name || ''}.
          </p>
        </div>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button onClick={() => router.push('/app/workspace')} className="gap-2 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 shadow-lg shadow-violet-500/25">
            <Sparkles className="h-4 w-4" />
            {t('generateContent')}
          </Button>
        </motion.div>
      </motion.div>

      {/* Onboarding hint for new users */}
      {weeklyTasks.length === 0 && !isLoading && (
        <OnboardingHint
          id="dashboard-get-started"
          title="Начните создавать контент"
          description="Перейдите в рабочее пространство, чтобы сгенерировать первый недельный контент для вашего бренда."
          action={{
            label: 'Перейти',
            onClick: () => router.push('/app/workspace'),
          }}
        />
      )}

      {/* Stats Cards */}
      {isLoading ? (
        <StatsCardSkeleton />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { title: t('thisWeek'), value: weeklyTasks.length, subtitle: t('scheduledPosts'), icon: Calendar, color: '', gradient: 'from-blue-500 to-cyan-500' },
            { title: t('needsApproval'), value: pendingApprovals, subtitle: t('awaitingReview'), icon: Clock, color: pendingApprovals > 0 ? 'border-amber-500/50' : '', iconColor: 'text-amber-500', gradient: 'from-amber-500 to-orange-500' },
            { title: t('issues'), value: errorsCount, subtitle: t('needAttention'), icon: AlertCircle, color: errorsCount > 0 ? 'border-red-500/50' : '', iconColor: 'text-red-500', gradient: 'from-red-500 to-rose-500' },
            { title: t('weeklyGrowth'), value: `+${insights?.weeklyGrowth || 0}%`, subtitle: t('vsLastWeek'), icon: TrendingUp, color: '', iconColor: 'text-emerald-500', valueColor: 'text-emerald-500', gradient: 'from-emerald-500 to-teal-500' },
          ].map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <HoverCard className={cn('rounded-xl border bg-card text-card-foreground shadow-sm', stat.color)}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className={cn('h-4 w-4 text-muted-foreground', stat.iconColor)} />
                </CardHeader>
                <CardContent>
                  <div className={cn('text-2xl font-bold', stat.valueColor)}>{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                </CardContent>
              </HoverCard>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Weekly Tasks */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('thisWeeksTasks')}</CardTitle>
                <CardDescription>{t('contentScheduled')}</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => router.push('/app/calendar')}>
                {t('viewAll')}
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <TaskListSkeleton />
              ) : weeklyTasks.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12 px-4"
                >
                  <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center mb-4">
                    <Calendar className="h-8 w-8 text-violet-500" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{t('noTasksScheduled')}</h3>
                  <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                    Сгенерируйте недельный контент, чтобы заполнить календарь
                  </p>
                  <Button onClick={() => router.push('/app/workspace')} className="bg-gradient-to-r from-violet-500 to-purple-600">
                    <Sparkles className="h-4 w-4 mr-2" />
                    {t('generateWeeklyContent')}
                  </Button>
                </motion.div>
              ) : (
                <StaggerList className="space-y-3">
                  {weeklyTasks.slice(0, 5).map((task) => (
                    <StaggerItem key={task.id}>
                      <motion.div
                        whileHover={{ x: 4, backgroundColor: 'hsl(var(--secondary) / 0.5)' }}
                        whileTap={{ scale: 0.99 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center justify-between p-3 rounded-lg border border-border cursor-pointer active:scale-[0.99]"
                        onClick={() => task.packId && router.push(`/app/packs/${task.packId}`)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{task.topic}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(task.dateTime).toLocaleDateString('ru-RU', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs capitalize">
                            {task.type.replace('_', ' ')}
                          </Badge>
                          <StatusBadge status={task.status} size="sm" />
                        </div>
                      </motion.div>
                    </StaggerItem>
                  ))}
                </StaggerList>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="space-y-6"
        >
          {/* Usage */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('usageThisPeriod')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {usageStats.map((stat) => {
                const percentage = (stat.used / stat.limit) * 100;
                const Icon = stat.icon;
                const isLow = percentage > 80;
                return (
                  <motion.div
                    key={stat.label}
                    className="space-y-2"
                    whileHover={{ scale: 1.01 }}
                    transition={{ duration: 0.1 }}
                  >
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span>{stat.label}</span>
                      </div>
                      <span className={cn(
                        "text-muted-foreground",
                        isLow && "text-amber-500 font-medium"
                      )}>
                        {stat.used}/{stat.limit}
                      </span>
                    </div>
                    <Progress
                      value={percentage}
                      className={cn("h-1.5", isLow && "[&>div]:bg-amber-500")}
                    />
                    {isLow && (
                      <p className="text-xs text-amber-500">Заканчивается!</p>
                    )}
                  </motion.div>
                );
              })}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-2"
                  onClick={() => router.push('/app/billing/topup')}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  {t('topUpResources')}
                </Button>
              </motion.div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('quickActions')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <motion.div
                    key={action.label}
                    whileHover={{ x: 2, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                  >
                    <Button
                      variant={action.primary ? 'default' : 'outline'}
                      className={cn(
                        "w-full justify-start gap-2",
                        action.primary && "bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
                      )}
                      onClick={() => router.push(action.href)}
                    >
                      <Icon className="h-4 w-4" />
                      {action.label}
                    </Button>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>

          {/* Brand Memory Status */}
          {currentBrand && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('brandMemory')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  {currentBrand.memoryStatus === 'ready' ? (
                    <>
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                        className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center"
                      >
                        <CheckCircle2 className="h-5 w-5 text-white" />
                      </motion.div>
                      <div>
                        <p className="text-sm font-medium">{t('brandMemoryReady')}</p>
                        <p className="text-xs text-muted-foreground">
                          {t('lastUpdated')} {new Date(currentBrand.updatedAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center"
                      >
                        <div className="h-5 w-5 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                      </motion.div>
                      <div>
                        <p className="text-sm font-medium">{t('processing')}</p>
                        <p className="text-xs text-muted-foreground">
                          {t('buildingMemory')}
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-3"
                    onClick={() => router.push(`/app/brands/${currentBrand.id}`)}
                  >
                    {t('viewBrandKit')}
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          )}

          {/* Pro tip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="border-dashed border-violet-500/30 bg-gradient-to-br from-violet-500/5 to-purple-500/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Совет</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Регулярно добавляйте результаты публикаций — ИИ будет учиться на ваших данных и улучшать контент.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
