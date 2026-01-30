'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  RefreshCw,
  Sparkles,
  Copy,
  Image,
  MessageSquare,
  Zap,
  Edit2,
  X,
  Eye,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingPage, ProgressLoader } from '@/components/ui/loading-state';
import { UpgradeModal } from '@/components/ui/limit-blocker';
import { PostPreview, PlatformSelector } from '@/components/ui/post-preview';
import { packsApi, tasksApi } from '@/lib/mock-api';
import { useApp } from '@/lib/store';
import type { Pack, QuickEditType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const quickEdits: { type: QuickEditType; label: string; icon: string }[] = [
  { type: 'simpler', label: 'Проще', icon: '✨' },
  { type: 'aggressive', label: 'Агрессивнее', icon: '🔥' },
  { type: 'emotion', label: 'Эмоции', icon: '💝' },
  { type: 'shorter', label: 'Короче', icon: '✂️' },
  { type: 'more_benefits', label: 'Выгоды', icon: '🎯' },
];

export default function PackEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { currentBrand } = useApp();
  const [pack, setPack] = useState<Pack | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editedContent, setEditedContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regenerateProgress, setRegenerateProgress] = useState(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [applyingQuickEdit, setApplyingQuickEdit] = useState<QuickEditType | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewPlatform, setPreviewPlatform] = useState<'instagram' | 'telegram' | 'vk'>('instagram');
  const [activeTab, setActiveTab] = useState('content');

  useEffect(() => {
    async function loadPack() {
      setIsLoading(true);
      try {
        const data = await packsApi.getById(id);
        setPack(data || null);
        if (data) setEditedContent(data.postMain);
      } finally {
        setIsLoading(false);
      }
    }
    loadPack();
  }, [id]);

  const handleSave = async () => {
    if (!pack) return;
    try {
      const updated = await packsApi.update(pack.id, { postMain: editedContent });
      setPack(updated);
      setIsEditing(false);
      toast.success('Изменения сохранены');
    } catch {
      toast.error('Ошибка сохранения');
    }
  };

  const handleApprove = async () => {
    if (!pack) return;
    try {
      const updated = await packsApi.approve(pack.id);
      setPack(updated);
      if (pack.taskId) {
        await tasksApi.updateStatus(pack.taskId, 'scheduled');
      }
      toast.success('Пак одобрен и запланирован');
    } catch {
      toast.error('Ошибка одобрения');
    }
  };

  const handleExport = async () => {
    if (!pack) return;
    try {
      await packsApi.export(pack.id);
      toast.success('Пак экспортирован!');
      const updated = await packsApi.getById(pack.id);
      if (updated) setPack(updated);
    } catch {
      toast.error('Ошибка экспорта');
    }
  };

  const handleRegenerate = async () => {
    if (!pack) return;
    setIsRegenerating(true);
    setRegenerateProgress(0);
    try {
      const updated = await packsApi.regenerate(pack.id, setRegenerateProgress);
      setPack(updated);
      setEditedContent(updated.postMain);
      toast.success('Контент перегенерирован');
    } catch {
      toast.error('Ошибка регенерации');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleQuickEdit = async (type: QuickEditType) => {
    if (!pack) return;
    setApplyingQuickEdit(type);
    try {
      const updated = await packsApi.applyQuickEdit(pack.id, type);
      setPack(updated);
      setEditedContent(updated.postMain);
      toast.success('Правка применена');
    } catch {
      toast.error('Ошибка');
    } finally {
      setApplyingQuickEdit(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Скопировано!');
  };

  if (isLoading) return <LoadingPage message="Загрузка пака..." />;
  if (!pack) return <div>Пак не найден</div>;

  // Decorative gradient blob
  const GradientBlob = ({ className }: { className?: string }) => (
    <div className={`absolute rounded-full blur-3xl opacity-10 pointer-events-none ${className}`} />
  );

  return (
    <div className="relative min-h-screen">
      {/* Decorative backgrounds */}
      <GradientBlob className="top-0 right-0 w-80 h-80 bg-gradient-to-br from-violet-500 to-purple-600" />
      <GradientBlob className="bottom-20 left-0 w-64 h-64 bg-gradient-to-tr from-emerald-400 to-teal-500" />

      <div className="relative space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold">Контент-пак</h1>
                <StatusBadge status={pack.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                Создан {new Date(pack.createdAt).toLocaleDateString('ru-RU')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setShowPreview(!showPreview)}>
              <Eye className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Превью</span>
            </Button>
            <Button variant="outline" onClick={handleRegenerate} disabled={isRegenerating}>
              <RefreshCw className={cn('h-4 w-4 mr-2', isRegenerating && 'animate-spin')} />
              <span className="hidden sm:inline">Перегенерировать</span>
            </Button>
            {pack.status !== 'approved' && pack.status !== 'exported' && (
              <Button onClick={handleApprove} className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Одобрить</span>
              </Button>
            )}
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Экспорт</span>
            </Button>
          </div>
        </motion.div>

        {/* Regeneration progress */}
        <AnimatePresence>
          {isRegenerating && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="border-violet-500/50 bg-gradient-to-r from-violet-500/5 to-purple-500/5">
                <CardContent className="py-6">
                  <ProgressLoader progress={regenerateProgress} message="Регенерация контента..." />
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Preview Panel */}
        <AnimatePresence>
          {showPreview && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="overflow-hidden">
                <CardHeader className="border-b bg-gradient-to-r from-violet-500/5 to-purple-500/5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <CardTitle>Превью публикации</CardTitle>
                      <CardDescription>Как будет выглядеть пост в соцсетях</CardDescription>
                    </div>
                    <PlatformSelector value={previewPlatform} onChange={setPreviewPlatform} />
                  </div>
                </CardHeader>
                <CardContent className="p-6 flex justify-center bg-zinc-50 dark:bg-zinc-900/50">
                  <PostPreview
                    brandName={currentBrand?.name || 'Brand'}
                    content={pack.postMain}
                    imageUrl={pack.visuals[0]?.url}
                    platform={previewPlatform}
                  />
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main content grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Main Post Card */}
            <Card className="overflow-hidden">
              <CardHeader className="border-b bg-gradient-to-r from-secondary/50 to-secondary/30">
                <div className="flex items-center justify-between">
                  <CardTitle>Текст поста</CardTitle>
                  {isEditing ? (
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
                        <X className="h-4 w-4 mr-1" /> Отмена
                      </Button>
                      <Button size="sm" onClick={handleSave} className="bg-gradient-to-r from-emerald-500 to-teal-600">
                        <CheckCircle2 className="h-4 w-4 mr-1" /> Сохранить
                      </Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>
                      <Edit2 className="h-4 w-4 mr-1" /> Редактировать
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {isEditing ? (
                  <Textarea
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    rows={8}
                    className="resize-none text-base"
                  />
                ) : (
                  <div className="relative group">
                    <p className="whitespace-pre-wrap text-base leading-relaxed">{pack.postMain}</p>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute top-0 right-0 opacity-0 group-hover:opacity-100"
                      onClick={() => copyToClipboard(pack.postMain)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Quick edits */}
                <div className="mt-6 pt-4 border-t">
                  <p className="text-sm font-medium mb-3">Быстрые правки</p>
                  <div className="flex flex-wrap gap-2">
                    {quickEdits.map((edit) => (
                      <motion.div key={edit.type} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleQuickEdit(edit.type)}
                          disabled={applyingQuickEdit !== null}
                          className="gap-1.5"
                        >
                          {applyingQuickEdit === edit.type ? (
                            <RefreshCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <span>{edit.icon}</span>
                          )}
                          {edit.label}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs for hooks, CTAs, variants */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full justify-start">
                <TabsTrigger value="hooks" className="gap-2">
                  Хуки <Badge variant="secondary" className="ml-1">{pack.hooks.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="ctas" className="gap-2">
                  CTA <Badge variant="secondary" className="ml-1">{pack.ctas.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="variants" className="gap-2">
                  Варианты <Badge variant="secondary" className="ml-1">{pack.variants.length}</Badge>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="hooks" className="mt-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      {pack.hooks.map((hook, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-secondary/50 to-secondary/30 group"
                        >
                          <span className="text-sm">{hook}</span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="opacity-0 group-hover:opacity-100 h-8 w-8"
                            onClick={() => copyToClipboard(hook)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ctas" className="mt-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      {pack.ctas.map((cta, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 group"
                        >
                          <span className="font-medium text-sm">{cta}</span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="opacity-0 group-hover:opacity-100 h-8 w-8"
                            onClick={() => copyToClipboard(cta)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="variants" className="mt-4">
                <Card>
                  <CardContent className="pt-6">
                    {pack.variants.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="h-12 w-12 mx-auto rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center mb-4">
                          <MessageSquare className="h-6 w-6 text-violet-500" />
                        </div>
                        <p className="text-muted-foreground mb-4">Вариантов пока нет</p>
                        <Button onClick={() => setShowUpgradeModal(true)} className="bg-gradient-to-r from-violet-500 to-purple-600">
                          <Zap className="h-4 w-4 mr-2" />
                          Сгенерировать варианты
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {pack.variants.map((v, i) => (
                          <motion.div
                            key={v.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="p-4 rounded-xl border border-border"
                          >
                            <Badge variant="secondary" className="mb-2 capitalize">{v.type.replace('_', ' ')}</Badge>
                            <p className="text-sm">{v.content}</p>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>

          {/* Right sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Visuals */}
            <Card className="overflow-hidden">
              <CardHeader className="border-b bg-gradient-to-r from-secondary/50 to-secondary/30">
                <CardTitle>Визуалы</CardTitle>
                <CardDescription>{pack.visuals.length} изображений</CardDescription>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-2">
                  {pack.visuals.map((visual) => (
                    <motion.div
                      key={visual.id}
                      whileHover={{ scale: 1.02 }}
                      className="relative aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-700"
                    >
                      {visual.status === 'ready' && visual.url ? (
                        <img src={visual.url} alt="" className="w-full h-full object-cover" />
                      ) : visual.status === 'generating' ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Image className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                      <StatusBadge status={visual.status} size="sm" className="absolute bottom-1 left-1" />
                    </motion.div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-4 gap-2">
                  <Sparkles className="h-4 w-4" />
                  Сгенерировать ещё
                </Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Действия</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => copyToClipboard(pack.postMain + '\n\n' + pack.ctas[0])}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Скопировать пост
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Скачать пак
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={handleRegenerate}
                  disabled={isRegenerating}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Перегенерировать всё
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <UpgradeModal
          open={showUpgradeModal}
          onClose={() => setShowUpgradeModal(false)}
          type="variations"
        />
      </div>
    </div>
  );
}
