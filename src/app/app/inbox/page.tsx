'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Inbox, CheckCircle2, Clock, AlertCircle, Archive, Sparkles, Check, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState, ProgressLoader, TaskListSkeleton } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { tasksApi, packsApi } from '@/lib/mock-api';
import type { Task, Pack } from '@/lib/types';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function InboxPage() {
  const router = useRouter();
  const { currentBrand, tasks, loadTasks, packs, loadPacks } = useApp();
  const { t } = useI18n();
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');

  useEffect(() => {
    async function loadData() {
      if (currentBrand) {
        setIsLoading(true);
        try {
          await Promise.all([
            loadTasks(currentBrand.id),
            loadPacks(currentBrand.id),
          ]);
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadData();
  }, [currentBrand, loadTasks, loadPacks]);

  const readyTasks = tasks.filter((t) => t.status === 'ready');
  const needsApproval = tasks.filter((t) => t.status === 'needs_approval' || t.status === 'needs_info');
  const errorTasks = tasks.filter((t) => t.status === 'error');
  const archivedTasks = tasks.filter((t) => t.status === 'published');

  const toggleTask = (id: string) => {
    setSelectedTasks((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleBatchApprove = async () => {
    if (selectedTasks.length === 0) return;
    try {
      await tasksApi.batchUpdateStatus(selectedTasks, 'scheduled');
      await loadTasks(currentBrand?.id);
      setSelectedTasks([]);
      toast.success(`${selectedTasks.length} задач одобрено`);
    } catch {
      toast.error('Ошибка при одобрении');
    }
  };

  const handleGenerateWeekly = async () => {
    if (!currentBrand) return;
    setIsGenerating(true);
    setProgress(0);
    try {
      await tasksApi.generateWeeklyTasks(currentBrand.id, (p, m) => {
        setProgress(p);
        setProgressMessage(m);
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

  const TaskCard = ({ task, index }: { task: Task; index: number }) => {
    const pack = packs.find((p) => p.taskId === task.id);
    return (
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.03 }}
        whileHover={{ x: 4, backgroundColor: 'hsl(var(--secondary) / 0.5)' }}
        whileTap={{ scale: 0.99 }}
        className="flex items-start gap-3 p-4 rounded-xl border border-border transition-all cursor-pointer"
        onClick={() => pack && router.push(`/app/packs/${pack.id}`)}
      >
        <Checkbox
          checked={selectedTasks.includes(task.id)}
          onCheckedChange={() => toggleTask(task.id)}
          onClick={(e) => e.stopPropagation()}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-medium">{task.topic}</h4>
              <p className="text-sm text-muted-foreground">
                {new Date(task.dateTime).toLocaleDateString('ru-RU', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <StatusBadge status={task.status} />
          </div>
          {pack && (
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
              {pack.postMain}
            </p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs capitalize">
              {task.type.replace('_', ' ')}
            </Badge>
            {task.campaignId && (
              <Badge variant="secondary" className="text-xs">
                {t('campaign')}
              </Badge>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  const TabContent = ({ taskList, emptyMessage, emptyAction }: { taskList: Task[]; emptyMessage: string; emptyAction?: React.ReactNode }) => (
    isLoading ? (
      <TaskListSkeleton />
    ) : taskList.length === 0 ? (
      <EmptyState
        icon={<Inbox className="h-8 w-8 text-violet-500" />}
        title="Здесь пусто"
        description={emptyMessage}
        action={emptyAction}
        variant="gradient"
        className="min-h-[200px]"
      />
    ) : (
      <div className="space-y-2">
        {taskList.map((task, index) => (
          <TaskCard key={task.id} task={task} index={index} />
        ))}
      </div>
    )
  );

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('inbox')}</h1>
          <p className="text-muted-foreground">{t('reviewAndApprove')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AnimatePresence>
            {selectedTasks.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex items-center gap-2"
              >
                <Button variant="outline" onClick={handleBatchApprove}>
                  <Check className="h-4 w-4 mr-2" />
                  {t('approve')} ({selectedTasks.length})
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  {t('export')}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            onClick={handleGenerateWeekly}
            disabled={isGenerating}
            className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 shadow-lg shadow-violet-500/25"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {t('generateWeekly')}
          </Button>
        </div>
      </motion.div>

      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="border-violet-500/50 bg-gradient-to-r from-violet-500/5 to-purple-500/5">
              <CardContent className="py-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center animate-pulse">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">Генерация контента</h3>
                    <p className="text-sm text-muted-foreground">{progressMessage}</p>
                  </div>
                </div>
                <ProgressLoader progress={progress} message={progressMessage} />
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Tabs defaultValue="ready">
          <TabsList className="mb-2">
            <TabsTrigger value="ready" className="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">{t('readyTab')}</span>
              {readyTasks.length > 0 && (
                <Badge variant="secondary" className="ml-1">{readyTasks.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="needs-edit" className="gap-2">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">{t('needsEditTab')}</span>
              {needsApproval.length > 0 && (
                <Badge variant="secondary" className="ml-1 bg-amber-500/20">{needsApproval.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="errors" className="gap-2">
              <AlertCircle className="h-4 w-4" />
              <span className="hidden sm:inline">{t('errorsTab')}</span>
              {errorTasks.length > 0 && (
                <Badge variant="secondary" className="ml-1 bg-red-500/20">{errorTasks.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="archive" className="gap-2">
              <Archive className="h-4 w-4" />
              <span className="hidden sm:inline">{t('archiveTab')}</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-4">
            <TabsContent value="ready">
              <TabContent
                taskList={readyTasks}
                emptyMessage={t('noReadyTasks')}
                emptyAction={
                  <Button onClick={handleGenerateWeekly} className="bg-gradient-to-r from-violet-500 to-purple-600">
                    <Sparkles className="h-4 w-4 mr-2" />
                    {t('generateWeekly')}
                  </Button>
                }
              />
            </TabsContent>
            <TabsContent value="needs-edit">
              <TabContent taskList={needsApproval} emptyMessage={t('noTasksNeedReview')} />
            </TabsContent>
            <TabsContent value="errors">
              <TabContent taskList={errorTasks} emptyMessage={t('noErrors')} />
            </TabsContent>
            <TabsContent value="archive">
              <TabContent taskList={archivedTasks} emptyMessage={t('noArchivedTasks')} />
            </TabsContent>
          </div>
        </Tabs>
      </motion.div>
    </div>
  );
}
