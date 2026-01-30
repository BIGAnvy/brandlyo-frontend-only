'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, TrendingUp, TrendingDown, Eye, MousePointer, Users, Star, ArrowRight, Plus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { insightsApi, resultsApi } from '@/lib/mock-api';
import type { InsightsSummary, WeeklyInsight, Result, Pack } from '@/lib/types';
import { mockWeeklyInsights } from '@/lib/mock-data';
import { motion } from 'framer-motion';

export default function InsightsPage() {
  const router = useRouter();
  const { currentBrand, packs } = useApp();
  const { t } = useI18n();
  const [summary, setSummary] = useState<InsightsSummary | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyInsight[]>([]);
  const [results, setResults] = useState<Result[]>([]);

  useEffect(() => {
    async function load() {
      if (!currentBrand) return;
      const [s, w, r] = await Promise.all([
        insightsApi.getSummary(currentBrand.id),
        insightsApi.getWeeklyData(currentBrand.id),
        resultsApi.getAll(),
      ]);
      setSummary(s);
      setWeeklyData(w);
      setResults(r);
    }
    load();
  }, [currentBrand]);

  const maxReach = Math.max(...weeklyData.map((w) => w.reach), 1);

  const packsWithoutResults = packs.filter(
    (p) => p.status === 'exported' && !results.find((r) => r.packId === p.id)
  );

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      warmup: 'Прогрев',
      sales: 'Продажи',
      expert: 'Экспертный',
      social_proof: 'Отзывы',
      promo: 'Промо',
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('insights')}</h1>
          <p className="text-muted-foreground">{t('trackPerformance')}</p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: t('totalReach'), value: summary?.totalReach?.toLocaleString() || 0, icon: Eye, growth: `+${summary?.weeklyGrowth || 0}% ${t('vsLastWeek')}` },
          { title: t('totalPosts'), value: summary?.totalPosts || 0, icon: BarChart3, subtitle: t('publishedThisPeriod') },
          { title: t('avgEngagement'), value: `${summary?.avgEngagement || 0}%`, icon: MousePointer, subtitle: t('clickThroughRate') },
          { title: t('bestPerformer'), value: getTypeLabel(summary?.bestPerformingType || ''), icon: Star, subtitle: t('contentType'), iconColor: 'text-amber-500' },
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.iconColor || 'text-muted-foreground'}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value || 'Н/Д'}</div>
                {stat.growth ? (
                  <div className="flex items-center text-xs text-emerald-500">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {stat.growth}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Weekly Performance Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('weeklyPerformance')}</CardTitle>
            <CardDescription>{t('reachOverTime')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {weeklyData.map((week, index) => (
                <motion.div
                  key={week.week}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span>{week.week}</span>
                    <span className="text-muted-foreground">{week.reach.toLocaleString()} {t('reach')}</span>
                  </div>
                  <div className="h-8 bg-secondary rounded-lg overflow-hidden relative">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(week.reach / maxReach) * 100}%` }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="h-full bg-foreground/20 rounded-lg"
                    />
                    <div className="absolute inset-0 flex items-center px-3">
                      <span className="text-xs">{week.posts} {t('posts')}, {week.clicks} {t('clicks')}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* What Works */}
        <Card>
          <CardHeader>
            <CardTitle>{t('whatWorksBest')}</CardTitle>
            <CardDescription>{t('insightsFromData')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-3 rounded-lg bg-emerald-500/10"
            >
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-medium">
                <TrendingUp className="h-4 w-4" />
                {t('socialProofPosts')}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {t('getMoreEngagement')}
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-3 rounded-lg bg-sky-500/10"
            >
              <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 text-sm font-medium">
                <Star className="h-4 w-4" />
                {t('tuesdayMornings')}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {t('bestTimeForAudience')}
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-3 rounded-lg bg-amber-500/10"
            >
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm font-medium">
                <TrendingDown className="h-4 w-4" />
                {t('longFormSales')}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {t('considerShorter')}
              </p>
            </motion.div>
          </CardContent>
        </Card>
      </div>

      {/* Add Results */}
      {packsWithoutResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('addResults')}</CardTitle>
            <CardDescription>{t('trackPublishedContent')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {packsWithoutResults.slice(0, 3).map((pack, index) => (
                <motion.div
                  key={pack.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded bg-secondary" />
                    <div>
                      <p className="font-medium text-sm line-clamp-1">{pack.postMain.slice(0, 50)}...</p>
                      <p className="text-xs text-muted-foreground">
                        Экспортировано {new Date(pack.createdAt).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => router.push(`/app/insights/packs/${pack.id}`)}>
                    <Plus className="h-4 w-4 mr-1" />
                    {t('addResultsBtn')}
                  </Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Results */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t('recentResults')}</CardTitle>
            <CardDescription>{t('performanceDataAdded')}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {results.length === 0 ? (
            <EmptyState
              icon={<BarChart3 className="h-10 w-10 text-violet-500" />}
              title={t('noResultsYet')}
              description={t('addResultsForInsights')}
              className="min-h-[150px]"
              variant="gradient"
            />
          ) : (
            <div className="space-y-3">
              {results.map((result, index) => {
                const pack = packs.find((p) => p.id === result.packId);
                return (
                  <motion.div
                    key={result.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="font-semibold">{result.reach?.toLocaleString() || '-'}</div>
                          <div className="text-[10px] text-muted-foreground">{t('reach')}</div>
                        </div>
                        <div>
                          <div className="font-semibold">{result.clicks || '-'}</div>
                          <div className="text-[10px] text-muted-foreground">{t('clicks')}</div>
                        </div>
                        <div>
                          <div className="font-semibold">{result.leads || '-'}</div>
                          <div className="text-[10px] text-muted-foreground">{t('leads')}</div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${star <= result.rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground'}`}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
