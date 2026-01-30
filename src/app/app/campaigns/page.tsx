'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Megaphone, Calendar, Target, TrendingUp, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState, TaskListSkeleton } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { motion } from 'framer-motion';

const campaignTemplates = [
  { type: 'product_launch', name: 'Запуск продукта', duration: '7-14 дней', icon: '🚀', description: 'Запустите новый продукт с максимальным эффектом' },
  { type: 'promotion', name: 'Неделя акций', duration: '7 дней', icon: '🎯', description: 'Стимулируйте продажи фокусированной акцией' },
  { type: 'social_proof', name: 'Серия отзывов', duration: '14 дней', icon: '⭐', description: 'Укрепите доверие отзывами и кейсами' },
];

export default function CampaignsPage() {
  const router = useRouter();
  const { campaigns, loadCampaigns, currentBrand, tasks } = useApp();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (currentBrand) {
        setIsLoading(true);
        try {
          await loadCampaigns(currentBrand.id);
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadData();
  }, [currentBrand, loadCampaigns]);

  const getProgress = (campaign: typeof campaigns[0]) => {
    if (!campaign.startDate || !campaign.endDate) return 0;
    const total = campaign.endDate.getTime() - campaign.startDate.getTime();
    const elapsed = Date.now() - campaign.startDate.getTime();
    return Math.min(100, Math.round((elapsed / total) * 100));
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Активна';
      case 'paused': return 'Приостановлена';
      case 'completed': return 'Завершена';
      case 'draft': return 'Черновик';
      default: return status;
    }
  };

  const getIntensityLabel = (intensity: string) => {
    switch (intensity) {
      case 'high': return 'Высокая';
      case 'medium': return 'Средняя';
      case 'low': return 'Низкая';
      default: return intensity;
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('campaigns')}</h1>
          <p className="text-muted-foreground">{t('launchCampaigns')}</p>
        </div>
        <Button onClick={() => router.push('/app/campaigns/new')}>
          <Plus className="h-4 w-4 mr-2" />
          {t('newCampaign')}
        </Button>
      </motion.div>

      {isLoading ? (
        <TaskListSkeleton />
      ) : campaigns.length === 0 ? (
        <>
          <EmptyState
            icon={<Megaphone className="h-8 w-8 text-violet-500" />}
            title={t('noCampaignsYet')}
            description={t('launchFirstCampaign')}
            variant="gradient"
            action={
              <Button onClick={() => router.push('/app/campaigns/new')}>
                <Plus className="h-4 w-4 mr-2" />
                {t('createCampaignBtn')}
              </Button>
            }
          />

          <div>
            <h2 className="text-lg font-semibold mb-4">{t('campaignTemplates')}</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {campaignTemplates.map((tpl, index) => (
                <motion.div
                  key={tpl.type}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -4 }}
                >
                  <Card
                    className="cursor-pointer hover:shadow-lg transition-all"
                    onClick={() => router.push(`/app/campaigns/new?type=${tpl.type}`)}
                  >
                    <CardHeader>
                      <div className="text-3xl mb-2">{tpl.icon}</div>
                      <CardTitle className="text-base">{tpl.name}</CardTitle>
                      <CardDescription>{tpl.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Badge variant="secondary">{tpl.duration}</Badge>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign, index) => {
            const progress = getProgress(campaign);
            const campaignTasks = tasks.filter((t) => t.campaignId === campaign.id);
            return (
              <motion.div
                key={campaign.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
              >
                <Card
                  className="cursor-pointer hover:shadow-lg transition-all"
                  onClick={() => router.push(`/app/campaigns/${campaign.id}`)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{campaign.name}</CardTitle>
                        <CardDescription>{campaign.goal}</CardDescription>
                      </div>
                      <StatusBadge status={campaign.status} size="sm" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-2 text-center text-sm">
                      <div>
                        <div className="font-semibold">{campaign.durationDays}</div>
                        <div className="text-[10px] text-muted-foreground">{t('days')}</div>
                      </div>
                      <div>
                        <div className="font-semibold">{campaignTasks.length}</div>
                        <div className="text-[10px] text-muted-foreground">{t('posts')}</div>
                      </div>
                      <div>
                        <div className="font-semibold">{getIntensityLabel(campaign.intensity)}</div>
                        <div className="text-[10px] text-muted-foreground">{t('intensity')}</div>
                      </div>
                    </div>

                    {campaign.status === 'active' && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{t('progress')}</span>
                          <span>{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>
                    )}

                    <Button variant="ghost" className="w-full">
                      {t('viewCampaign')}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: campaigns.length * 0.05 }}
          >
            <Card
              className="border-dashed cursor-pointer hover:border-foreground/50 flex items-center justify-center min-h-[200px] transition-colors"
              onClick={() => router.push('/app/campaigns/new')}
            >
              <div className="text-center p-6">
                <Plus className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="font-medium">{t('newCampaign')}</p>
              </div>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
}
