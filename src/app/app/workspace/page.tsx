'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  ArrowRight,
  Calendar,
  Clock,
  FileText,
  Image,
  Target,
  Users,
  Zap,
  Eye,
  Copy,
  RefreshCw,
  ChevronRight,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Play,
  Brain,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/ui/status-badge';
import { PostPreview, PlatformSelector } from '@/components/ui/post-preview';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { tasksApi, packsApi } from '@/lib/mock-api';
import { ProgressLoader, BrandHeroSkeleton, PackListSkeleton, PreviewSkeleton } from '@/components/ui/loading-state';
import { OnboardingHint } from '@/components/ui/onboarding-hint';
import type { Pack } from '@/lib/types';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function WorkspacePage() {
  const router = useRouter();
  const { currentBrand, packs, loadPacks, tasks, loadTasks, billing } = useApp();
  const { t } = useI18n();
  const [selectedPack, setSelectedPack] = useState<Pack | null>(null);
  const [previewPlatform, setPreviewPlatform] = useState<'instagram' | 'telegram' | 'vk'>('instagram');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationMessage, setGenerationMessage] = useState('');

  useEffect(() => {
    async function loadData() {
      if (currentBrand) {
        setIsLoading(true);
        try {
          await Promise.all([
            loadPacks(currentBrand.id),
            loadTasks(currentBrand.id),
          ]);
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadData();
  }, [currentBrand, loadPacks, loadTasks]);

  useEffect(() => {
    if (packs.length > 0 && !selectedPack) {
      setSelectedPack(packs[0]);
    }
  }, [packs, selectedPack]);

  const handleQuickGenerate = async () => {
    if (!currentBrand) return;
    setIsGenerating(true);
    setGenerationProgress(0);
    try {
      await tasksApi.generateWeeklyTasks(currentBrand.id, (p, m) => {
        setGenerationProgress(p);
        setGenerationMessage(m);
      });
      await loadTasks(currentBrand.id);
      await loadPacks(currentBrand.id);
      toast.success('Контент сгенерирован!');
    } catch {
      toast.error('Ошибка генерации');
    } finally {
      setIsGenerating(false);
    }
  };

  const pendingApprovals = tasks.filter(t => t.status === 'needs_approval').length;
  const readyPacks = packs.filter(p => p.status === 'ready' || p.status === 'approved');

  // Decorative gradient blobs
  const GradientBlob = ({ className }: { className?: string }) => (
    <div className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`} />
  );

  return (
    <div className="relative min-h-screen">
      {/* Decorative background elements */}
      <GradientBlob className="top-0 right-0 w-96 h-96 bg-gradient-to-br from-violet-500 to-purple-600" />
      <GradientBlob className="bottom-20 left-0 w-80 h-80 bg-gradient-to-tr from-amber-400 to-orange-500" />
      <GradientBlob className="top-1/2 right-1/4 w-64 h-64 bg-gradient-to-br from-emerald-400 to-teal-500" />

      <div className="relative space-y-6">
        {/* Hero section with brand info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-800 dark:from-zinc-800 dark:to-zinc-900 text-white p-6 md:p-8"
        >
          {/* Decorative pattern */}
          <div className="absolute inset-0 opacity-10">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="white" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />
            </svg>
          </div>

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-start gap-4">
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                className="relative"
              >
                <Avatar className="h-16 w-16 md:h-20 md:w-20 border-4 border-white/20">
                  <AvatarFallback className="text-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white">
                    {currentBrand?.name?.charAt(0) || 'B'}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-zinc-900">
                  <CheckCircle2 className="h-3 w-3 text-white" />
                </div>
              </motion.div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">{currentBrand?.name || 'Рабочее пространство'}</h1>
                <p className="text-white/60 mt-1">{currentBrand?.category}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <Badge className="bg-white/10 hover:bg-white/20 text-white border-0">
                    <Brain className="h-3 w-3 mr-1" />
                    Память готова
                  </Badge>
                  <Badge className="bg-white/10 hover:bg-white/20 text-white border-0">
                    {currentBrand?.usp?.length || 0} УТП
                  </Badge>
                  <Badge className="bg-white/10 hover:bg-white/20 text-white border-0">
                    {currentBrand?.audiences?.length || 0} аудиторий
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-purple-500/25"
                  onClick={handleQuickGenerate}
                  disabled={isGenerating}
                >
                  <Sparkles className="h-5 w-5 mr-2" />
                  Сгенерировать контент
                </Button>
              </motion.div>
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
                onClick={() => router.push(`/app/brands/${currentBrand?.id}`)}
              >
                <Target className="h-5 w-5 mr-2" />
                Бренд-кит
              </Button>
            </div>
          </div>

          {/* Quick stats */}
          <div className="relative grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {[
              { label: 'На этой неделе', value: tasks.filter(t => t.status !== 'published').length, icon: Calendar, color: 'from-blue-400 to-blue-600' },
              { label: 'На проверке', value: pendingApprovals, icon: Clock, color: 'from-amber-400 to-orange-500' },
              { label: 'Готовых паков', value: readyPacks.length, icon: FileText, color: 'from-emerald-400 to-teal-500' },
              { label: 'Рост за неделю', value: '+12%', icon: TrendingUp, color: 'from-pink-400 to-rose-500' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10"
              >
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                    <stat.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-white/60">{stat.label}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Generation progress */}
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <Card className="border-violet-500/50 bg-gradient-to-r from-violet-500/5 to-purple-500/5">
              <CardContent className="py-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center animate-pulse">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">Генерация контента</h3>
                    <p className="text-sm text-muted-foreground">{generationMessage}</p>
                  </div>
                </div>
                <Progress value={generationProgress} className="h-2" />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Onboarding hint for first-time users */}
        {!isLoading && packs.length === 0 && (
          <OnboardingHint
            id="workspace-first-content"
            title="Добро пожаловать в рабочее пространство!"
            description="Здесь вы можете сгенерировать контент для вашего бренда. Нажмите кнопку выше, чтобы создать первую неделю постов."
          />
        )}

        {/* Main content grid */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left column - Packs list */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Недавние паки</h2>
              <Button variant="ghost" size="sm" onClick={() => router.push('/app/library')}>
                Все паки
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 scrollbar-hide">
              {isLoading ? (
                <PackListSkeleton />
              ) : packs.slice(0, 8).map((pack, i) => {
                const task = tasks.find(t => t.id === pack.taskId);
                const isSelected = selectedPack?.id === pack.id;
                return (
                  <motion.div
                    key={pack.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedPack(pack)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-violet-500 bg-violet-500/5 shadow-lg shadow-violet-500/10'
                        : 'border-border hover:border-violet-500/50 hover:bg-secondary/50'
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className="h-14 w-14 rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-700 flex-shrink-0 overflow-hidden">
                        {pack.visuals[0]?.url ? (
                          <img src={pack.visuals[0].url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Image className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm line-clamp-1">{task?.topic || 'Без названия'}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{pack.postMain.slice(0, 80)}...</p>
                        <div className="flex items-center gap-2 mt-2">
                          <StatusBadge status={pack.status} size="sm" />
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(pack.createdAt).toLocaleDateString('ru-RU')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {!isLoading && packs.length === 0 && (
                <div className="text-center py-12 px-4">
                  <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center mb-4">
                    <Sparkles className="h-8 w-8 text-violet-500" />
                  </div>
                  <h3 className="font-semibold mb-2">Пока нет контент-паков</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Сгенерируйте первый контент для вашего бренда
                  </p>
                  <Button onClick={handleQuickGenerate}>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Сгенерировать
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right column - Preview */}
          <div className="lg:col-span-3">
            <Card className="overflow-hidden">
              <CardHeader className="border-b bg-gradient-to-r from-violet-500/5 to-purple-500/5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <CardTitle>Превью поста</CardTitle>
                    <CardDescription>Как будет выглядеть публикация</CardDescription>
                  </div>
                  <PlatformSelector value={previewPlatform} onChange={setPreviewPlatform} />
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {selectedPack ? (
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Preview */}
                    <div className="flex justify-center">
                      <PostPreview
                        brandName={currentBrand?.name || 'Brand'}
                        content={selectedPack.postMain}
                        imageUrl={selectedPack.visuals[0]?.url}
                        platform={previewPlatform}
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="font-semibold mb-2">Текст поста</h3>
                        <div className="p-3 rounded-lg bg-secondary/50 text-sm">
                          {selectedPack.postMain}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-2">Хуки ({selectedPack.hooks.length})</h3>
                        <div className="space-y-2">
                          {selectedPack.hooks.map((hook, i) => (
                            <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30">
                              <span className="text-sm flex-1">{hook}</span>
                              <Button size="icon" variant="ghost" className="h-7 w-7">
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-4 border-t">
                        <Button onClick={() => router.push(`/app/packs/${selectedPack.id}`)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Открыть редактор
                        </Button>
                        <Button variant="outline">
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Перегенерировать
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <p className="text-muted-foreground">Выберите пак для предпросмотра</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Brand knowledge section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                    <Brain className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle>Память бренда</CardTitle>
                    <CardDescription>Всё что знает ИИ о вашем бренде</CardDescription>
                  </div>
                </div>
                <Button variant="outline" onClick={() => router.push(`/app/brands/${currentBrand?.id}`)}>
                  Редактировать
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* USPs */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20">
                  <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Target className="h-4 w-4 text-violet-500" />
                    УТП
                  </h4>
                  <div className="space-y-2">
                    {currentBrand?.usp?.slice(0, 3).map((usp, i) => (
                      <p key={i} className="text-sm text-muted-foreground">• {usp}</p>
                    ))}
                  </div>
                </div>

                {/* Audiences */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
                  <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    Аудитории
                  </h4>
                  <div className="space-y-2">
                    {currentBrand?.audiences?.slice(0, 3).map((aud, i) => (
                      <p key={i} className="text-sm text-muted-foreground">• {aud.name}</p>
                    ))}
                  </div>
                </div>

                {/* Tone */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                  <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-amber-500" />
                    Тон коммуникации
                  </h4>
                  <Badge variant="secondary" className="capitalize">{currentBrand?.tone || 'professional'}</Badge>
                  <p className="text-sm text-muted-foreground mt-2">Основной стиль общения с аудиторией</p>
                </div>

                {/* Offers */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
                  <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-500" />
                    Акции
                  </h4>
                  {currentBrand?.offers?.length ? (
                    <div className="space-y-2">
                      {currentBrand.offers.slice(0, 2).map((offer, i) => (
                        <p key={i} className="text-sm text-muted-foreground">• {offer.name}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Нет активных акций</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick actions */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Календарь', desc: 'План публикаций', icon: Calendar, href: '/app/calendar', color: 'from-blue-500 to-cyan-500' },
            { label: 'Входящие', desc: `${pendingApprovals} на проверке`, icon: AlertCircle, href: '/app/inbox', color: 'from-amber-500 to-orange-500' },
            { label: 'Кампании', desc: 'Запустить промо', icon: Play, href: '/app/campaigns', color: 'from-pink-500 to-rose-500' },
            { label: 'Аналитика', desc: 'Результаты', icon: TrendingUp, href: '/app/insights', color: 'from-emerald-500 to-teal-500' },
          ].map((action, i) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.05 }}
              whileHover={{ y: -4 }}
            >
              <Card
                className="cursor-pointer hover:shadow-lg transition-all group overflow-hidden"
                onClick={() => router.push(action.href)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                      <action.icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{action.label}</p>
                      <p className="text-sm text-muted-foreground">{action.desc}</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
