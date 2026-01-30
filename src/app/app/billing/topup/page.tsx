'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, FileText, Image, Layers, Sparkles, Check, Zap, Package, Info, HelpCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { billingApi } from '@/lib/mock-api';
import { topUpPackages } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const categories = [
  {
    key: 'posts' as const,
    label: 'Посты',
    icon: FileText,
    description: 'Создавайте больше контента',
    hint: 'Посты — это основной текстовый контент для ваших соцсетей. Каждый пост включает текст, хуки и призывы к действию.',
    useCases: ['Еженедельные публикации', 'Сторис и посты в ленту', 'Анонсы и новости']
  },
  {
    key: 'visuals' as const,
    label: 'Визуалы',
    icon: Image,
    description: 'Генерируйте изображения',
    hint: 'Визуалы — это AI-сгенерированные изображения для ваших постов. Идеально подходят для привлечения внимания.',
    useCases: ['Обложки постов', 'Иллюстрации', 'Инфографика']
  },
  {
    key: 'campaigns' as const,
    label: 'Кампании',
    icon: Layers,
    description: 'Запускайте промо-акции',
    hint: 'Кампании — это серии связанных постов для достижения конкретной цели (запуск продукта, промо, отзывы).',
    useCases: ['Запуск продукта', 'Промо-акции', 'Серии контента']
  },
  {
    key: 'variations' as const,
    label: 'Вариации',
    icon: Sparkles,
    description: 'Больше вариантов текста',
    hint: 'Вариации — это альтернативные версии поста с разным тоном, длиной или акцентами.',
    useCases: ['A/B тестирование', 'Адаптация под платформу', 'Разные аудитории']
  },
];

// Пакеты (бандлы) - комплексные покупки
const bundles = [
  {
    id: 'starter',
    name: 'Стартовый пакет',
    description: 'Идеально для начала',
    price: 990,
    savings: 15,
    contents: { posts: 10, visuals: 10, campaigns: 1, variations: 5 },
    popular: false,
  },
  {
    id: 'growth',
    name: 'Пакет роста',
    description: 'Самый популярный выбор',
    price: 2490,
    savings: 25,
    contents: { posts: 30, visuals: 25, campaigns: 3, variations: 15 },
    popular: true,
  },
  {
    id: 'pro',
    name: 'Про пакет',
    description: 'Максимум возможностей',
    price: 4990,
    savings: 35,
    contents: { posts: 75, visuals: 60, campaigns: 8, variations: 40 },
    popular: false,
  },
];

export default function TopUpPage() {
  const router = useRouter();
  const { billing, loadBilling } = useApp();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'bundles' | 'individual'>('bundles');
  const [selectedCategory, setSelectedCategory] = useState<'posts' | 'visuals' | 'campaigns' | 'variations'>('posts');
  const [isPurchasing, setIsPurchasing] = useState<string | null>(null);

  const handlePurchase = async (type: typeof selectedCategory, amount: number, price: number) => {
    const key = `${type}-${amount}`;
    setIsPurchasing(key);
    try {
      await billingApi.purchaseTopUp(type, amount, price);
      await loadBilling();
      toast.success(`Добавлено ${amount} ${type === 'posts' ? 'постов' : type === 'visuals' ? 'визуалов' : type === 'campaigns' ? 'кампаний' : 'вариаций'}!`);
    } catch {
      toast.error('Ошибка покупки');
    } finally {
      setIsPurchasing(null);
    }
  };

  const handleBundlePurchase = async (bundleId: string, price: number, contents: typeof bundles[0]['contents']) => {
    setIsPurchasing(bundleId);
    try {
      // Simulate purchasing all items in bundle
      await new Promise(resolve => setTimeout(resolve, 1500));
      await loadBilling();
      toast.success('Пакет успешно приобретён!');
    } catch {
      toast.error('Ошибка покупки');
    } finally {
      setIsPurchasing(null);
    }
  };

  const currentCategory = categories.find((c) => c.key === selectedCategory)!;

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <Button variant="ghost" size="icon" onClick={() => router.push('/app/billing')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Пополнение ресурсов</h1>
            <p className="text-muted-foreground">Купите дополнительные ресурсы для создания контента</p>
          </div>
        </motion.div>

        {/* Current Usage */}
        {billing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Текущий баланс</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    const used = billing.used[cat.key];
                    const limit = billing.limits[cat.key];
                    const remaining = limit - used;
                    const isLow = remaining < limit * 0.2;
                    return (
                      <div
                        key={cat.key}
                        className={cn(
                          'p-4 rounded-xl text-center transition-colors',
                          selectedCategory === cat.key && activeTab === 'individual' ? 'bg-secondary' : '',
                          isLow ? 'bg-amber-500/10' : ''
                        )}
                      >
                        <Icon className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                        <div className={cn('text-2xl font-bold', isLow && 'text-amber-500')}>{remaining}</div>
                        <div className="text-xs text-muted-foreground">{cat.label}</div>
                        {isLow && <Badge variant="secondary" className="mt-1 text-[10px] bg-amber-500/20">Мало</Badge>}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto">
            <TabsTrigger value="bundles" className="gap-2">
              <Package className="h-4 w-4" />
              Пакеты
            </TabsTrigger>
            <TabsTrigger value="individual" className="gap-2">
              <Zap className="h-4 w-4" />
              По отдельности
            </TabsTrigger>
          </TabsList>

          {/* Bundles Tab */}
          <TabsContent value="bundles" className="mt-6">
            <div className="mb-6 p-4 rounded-xl bg-secondary/50 flex items-start gap-3">
              <Info className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="font-medium text-sm">Пакеты — выгодная комплексная покупка</p>
                <p className="text-sm text-muted-foreground">
                  Получите скидку до 35% при покупке пакета ресурсов. Все ресурсы из пакета сразу добавляются к вашему балансу.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {bundles.map((bundle, index) => (
                <motion.div
                  key={bundle.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={cn(
                    'relative overflow-hidden',
                    bundle.popular && 'border-foreground shadow-lg'
                  )}>
                    {bundle.popular && (
                      <div className="absolute top-0 left-0 right-0 bg-foreground text-background text-center text-xs py-1 font-medium">
                        Популярный выбор
                      </div>
                    )}
                    <CardHeader className={cn('text-center', bundle.popular && 'pt-8')}>
                      <CardTitle className="text-lg">{bundle.name}</CardTitle>
                      <CardDescription>{bundle.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <span className="text-3xl font-bold">{bundle.price}</span>
                        <span className="text-muted-foreground"> ₽</span>
                        <Badge variant="secondary" className="ml-2 bg-emerald-500/20 text-emerald-600">
                          -{bundle.savings}%
                        </Badge>
                      </div>

                      <div className="space-y-2 py-4 border-y">
                        {Object.entries(bundle.contents).map(([key, value]) => {
                          const cat = categories.find(c => c.key === key);
                          if (!cat) return null;
                          const Icon = cat.icon;
                          return (
                            <div key={key} className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4 text-muted-foreground" />
                                <span>{cat.label}</span>
                              </div>
                              <span className="font-semibold">{value}</span>
                            </div>
                          );
                        })}
                      </div>

                      <Button
                        className={cn(
                          'w-full',
                          bundle.popular && 'bg-foreground text-background hover:bg-foreground/90'
                        )}
                        variant={bundle.popular ? 'default' : 'outline'}
                        disabled={isPurchasing !== null}
                        onClick={() => handleBundlePurchase(bundle.id, bundle.price, bundle.contents)}
                      >
                        {isPurchasing === bundle.id ? 'Обработка...' : 'Купить пакет'}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          {/* Individual Tab */}
          <TabsContent value="individual" className="mt-6">
            {/* Category Selection */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setSelectedCategory(cat.key)}
                    className={cn(
                      'p-4 rounded-xl border text-left transition-all',
                      isSelected
                        ? 'border-foreground bg-secondary'
                        : 'border-border hover:border-foreground/50'
                    )}
                  >
                    <Icon className="h-5 w-5 mb-2" />
                    <p className="font-medium text-sm">{cat.label}</p>
                    <p className="text-xs text-muted-foreground">{cat.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Category Hint */}
            <div className="mb-6 p-4 rounded-xl bg-secondary/50 space-y-3">
              <div className="flex items-start gap-3">
                <HelpCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Что такое {currentCategory.label.toLowerCase()}?</p>
                  <p className="text-sm text-muted-foreground">{currentCategory.hint}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentCategory.useCases.map((useCase) => (
                  <Badge key={useCase} variant="secondary" className="text-xs">
                    {useCase}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Packages for selected category */}
            <div className="grid gap-4 sm:grid-cols-3">
              {topUpPackages[selectedCategory].map((pkg, index) => {
                const isPopular = index === 1;
                const key = `${selectedCategory}-${pkg.amount}`;
                return (
                  <motion.div
                    key={pkg.amount}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className={cn('relative', isPopular && 'border-foreground')}>
                      {isPopular && (
                        <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-foreground">
                          Популярное
                        </Badge>
                      )}
                      <CardHeader className="text-center pb-2">
                        <CardTitle className="text-3xl">{pkg.amount}</CardTitle>
                        <CardDescription>{currentCategory.label.toLowerCase()}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="text-center">
                          <span className="text-2xl font-bold">{pkg.price}</span>
                          <span className="text-muted-foreground"> ₽</span>
                        </div>
                        <p className="text-center text-sm text-muted-foreground">
                          {(pkg.price / pkg.amount).toFixed(0)} ₽ за шт.
                        </p>
                        <Button
                          className="w-full"
                          variant={isPopular ? 'default' : 'outline'}
                          disabled={isPurchasing !== null}
                          onClick={() => handlePurchase(selectedCategory, pkg.amount, pkg.price)}
                        >
                          {isPurchasing === key ? 'Обработка...' : (
                            <>
                              <Zap className="h-4 w-4 mr-2" />
                              Купить
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>

        {/* Info */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Check className="h-5 w-5 text-emerald-500 mt-0.5" />
              <div>
                <p className="font-medium">Ресурсы никогда не сгорают</p>
                <p className="text-sm text-muted-foreground">
                  Купленные ресурсы добавляются к вашему аккаунту навсегда. Они переносятся между периодами тарификации.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}
