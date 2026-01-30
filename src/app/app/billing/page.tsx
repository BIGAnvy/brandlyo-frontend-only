'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Zap, CreditCard, FileText, Image, Layers, Sparkles, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { billingApi } from '@/lib/mock-api';
import { planDetails } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function BillingPage() {
  const router = useRouter();
  const { billing, loadBilling } = useApp();
  const { t } = useI18n();
  const [isUpgrading, setIsUpgrading] = useState<string | null>(null);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const handleUpgrade = async (plan: 'free' | 'starter' | 'pro' | 'business') => {
    if (billing?.plan === plan) return;
    setIsUpgrading(plan);
    try {
      await billingApi.upgradePlan(plan);
      await loadBilling();
      toast.success(`Переход на тариф ${planDetails[plan].name} выполнен!`);
    } catch {
      toast.error('Ошибка перехода на тариф');
    } finally {
      setIsUpgrading(null);
    }
  };

  const getPlanName = (key: string) => {
    const names: Record<string, string> = {
      free: 'Бесплатный',
      starter: 'Стартовый',
      pro: 'Про',
      business: 'Бизнес',
    };
    return names[key] || key;
  };

  const getFeatureTranslation = (feature: string) => {
    const translations: Record<string, string> = {
      'Basic AI generation': 'Базовая ИИ-генерация',
      '1 brand': '1 бренд',
      'Email support': 'Email-поддержка',
      'Full AI features': 'Полные возможности ИИ',
      '3 brands': '3 бренда',
      'Priority support': 'Приоритетная поддержка',
      'Advanced analytics': 'Продвинутая аналитика',
      '10 brands': '10 брендов',
      'Campaign builder': 'Конструктор кампаний',
      'API access': 'Доступ к API',
      'Unlimited brands': 'Безлимитные бренды',
      'Custom integrations': 'Кастомные интеграции',
      'Dedicated support': 'Выделенная поддержка',
    };
    return translations[feature] || feature;
  };

  const usageItems = billing ? [
    { label: t('posts'), icon: FileText, used: billing.used.posts, limit: billing.limits.posts },
    { label: 'Визуалы', icon: Image, used: billing.used.visuals, limit: billing.limits.visuals },
    { label: t('campaigns'), icon: Layers, used: billing.used.campaigns, limit: billing.limits.campaigns },
    { label: 'Вариации', icon: Sparkles, used: billing.used.variations, limit: billing.limits.variations },
  ] : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('billing')}</h1>
          <p className="text-muted-foreground">{t('manageSubscription')}</p>
        </div>
        <Button onClick={() => router.push('/app/billing/topup')}>
          <Zap className="h-4 w-4 mr-2" />
          {t('topUpResources')}
        </Button>
      </motion.div>

      <Tabs defaultValue="plan">
        <TabsList>
          <TabsTrigger value="plan">{t('plan')}</TabsTrigger>
          <TabsTrigger value="usage">{t('usage')}</TabsTrigger>
          <TabsTrigger value="history">{t('historyTab')}</TabsTrigger>
        </TabsList>

        <TabsContent value="plan" className="mt-6 space-y-6">
          {/* Current Plan */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{t('currentPlan')}</CardTitle>
                  <CardDescription>
                    {t('renewsOn')} {billing?.currentPeriodEnd ? new Date(billing.currentPeriodEnd).toLocaleDateString('ru-RU') : 'Н/Д'}
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-lg px-4 py-1 capitalize">
                  {getPlanName(billing?.plan || 'free')}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* Plans */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(Object.entries(planDetails) as [keyof typeof planDetails, typeof planDetails.free][]).map(([key, plan]) => {
              const isCurrent = billing?.plan === key;
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                >
                  <Card className={cn('relative h-full', isCurrent && 'border-foreground')}>
                    {isCurrent && (
                      <Badge className="absolute -top-2 left-4">{t('current')}</Badge>
                    )}
                    <CardHeader>
                      <CardTitle>{getPlanName(key)}</CardTitle>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold">
                          {plan.price === 0 ? t('free') : `${plan.price}`}
                        </span>
                        {plan.price > 0 && <span className="text-muted-foreground">₽/{t('monthShort')}</span>}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Посты</span>
                          <span>{plan.limits.posts}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Визуалы</span>
                          <span>{plan.limits.visuals}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Кампании</span>
                          <span>{plan.limits.campaigns}</span>
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-center gap-2 text-sm">
                            <Check className="h-4 w-4 text-emerald-500" />
                            {getFeatureTranslation(feature)}
                          </li>
                        ))}
                      </ul>
                      <Button
                        variant={isCurrent ? 'outline' : 'default'}
                        className="w-full"
                        disabled={isCurrent || isUpgrading !== null}
                        onClick={() => handleUpgrade(key)}
                      >
                        {isUpgrading === key ? t('upgrading') : isCurrent ? t('currentPlanLabel') : t('upgrade')}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="usage" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('resourceUsage')}</CardTitle>
              <CardDescription>{t('yourUsageThisPeriod')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {usageItems.map((item) => {
                const Icon = item.icon;
                const percentage = (item.used / item.limit) * 100;
                const isLow = percentage > 80;
                return (
                  <motion.div
                    key={item.label}
                    className="space-y-2"
                    whileHover={{ scale: 1.01 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className={cn('h-4 w-4', isLow ? 'text-amber-500' : 'text-muted-foreground')} />
                        <span className="font-medium">{item.label}</span>
                      </div>
                      <span className={cn('text-sm', isLow && 'text-amber-500')}>
                        {item.used} / {item.limit}
                      </span>
                    </div>
                    <Progress value={percentage} className={cn('h-2', isLow && '[&>div]:bg-amber-500')} />
                    {isLow && (
                      <p className="text-xs text-amber-500">
                        {t('runningLow')}
                      </p>
                    )}
                  </motion.div>
                );
              })}
              <Button variant="outline" className="w-full" onClick={() => router.push('/app/billing/topup')}>
                <Zap className="h-4 w-4 mr-2" />
                {t('topUpResources')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('purchaseHistory')}</CardTitle>
              <CardDescription>{t('recentTransactions')}</CardDescription>
            </CardHeader>
            <CardContent>
              {billing?.topupsHistory.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">{t('noTransactionsYet')}</p>
              ) : (
                <div className="space-y-3">
                  {billing?.topupsHistory.map((topup) => {
                    const typeLabels: Record<string, string> = {
                      posts: 'Посты',
                      visuals: 'Визуалы',
                      campaigns: 'Кампании',
                      variations: 'Вариации',
                    };
                    return (
                      <motion.div
                        key={topup.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                      >
                        <div>
                          <p className="font-medium">{t('topup')} {typeLabels[topup.type] || topup.type}</p>
                          <p className="text-sm text-muted-foreground">
                            +{topup.amount} {typeLabels[topup.type]?.toLowerCase() || topup.type}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{topup.price} ₽</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(topup.purchasedAt).toLocaleDateString('ru-RU')}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
