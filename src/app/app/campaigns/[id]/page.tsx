'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Target,
  TrendingUp,
  Pause,
  Play,
  Trash2,
  MoreHorizontal,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingPage, TaskListSkeleton } from '@/components/ui/loading-state';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import type { Campaign, Task } from '@/lib/types';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { campaigns, tasks, loadCampaigns, loadTasks, currentBrand } = useApp();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(true);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [campaignTasks, setCampaignTasks] = useState<Task[]>([]);

  useEffect(() => {
    async function loadData() {
      if (currentBrand) {
        setIsLoading(true);
        try {
          await Promise.all([
            loadCampaigns(currentBrand.id),
            loadTasks(currentBrand.id),
          ]);
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadData();
  }, [currentBrand, loadCampaigns, loadTasks]);

  useEffect(() => {
    const foundCampaign = campaigns.find(c => c.id === id);
    setCampaign(foundCampaign || null);
    if (foundCampaign) {
      setCampaignTasks(tasks.filter(t => t.campaignId === foundCampaign.id));
    }
  }, [campaigns, tasks, id]);

  const getProgress = () => {
    if (!campaign?.startDate || !campaign?.endDate) return 0;
    const total = campaign.endDate.getTime() - campaign.startDate.getTime();
    const elapsed = Date.now() - campaign.startDate.getTime();
    return Math.min(100, Math.round((elapsed / total) * 100));
  };

  const handlePause = () => {
    toast.success('Кампания приостановлена');
  };

  const handleResume = () => {
    toast.success('Кампания возобновлена');
  };

  const handleDelete = () => {
    toast.success('Кампания удалена');
    router.push('/app/campaigns');
  };

  if (isLoading) return <LoadingPage message="Загрузка кампании..." />;
  if (!campaign) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Кампания не найдена</h2>
        <Button onClick={() => router.push('/app/campaigns')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          К списку кампаний
        </Button>
      </div>
    );
  }

  const progress = getProgress();
  const completedTasks = campaignTasks.filter(t => t.status === 'published' || t.status === 'scheduled');
  const pendingTasks = campaignTasks.filter(t => t.status === 'needs_approval' || t.status === 'ready');

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/app/campaigns')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{campaign.name}</h1>
              <StatusBadge status={campaign.status} />
            </div>
            <p className="text-muted-foreground">{campaign.goal}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {campaign.status === 'active' ? (
            <Button variant="outline" onClick={handlePause}>
              <Pause className="h-4 w-4 mr-2" />
              Приостановить
            </Button>
          ) : campaign.status === 'paused' ? (
            <Button variant="outline" onClick={handleResume}>
              <Play className="h-4 w-4 mr-2" />
              Возобновить
            </Button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleDelete} className="text-red-500">
                <Trash2 className="h-4 w-4 mr-2" />
                Удалить кампанию
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Длительность', value: `${campaign.durationDays} дней`, icon: Calendar },
          { label: 'Интенсивность', value: campaign.intensity === 'high' ? 'Высокая' : campaign.intensity === 'medium' ? 'Средняя' : 'Низкая', icon: TrendingUp },
          { label: 'Всего постов', value: campaignTasks.length, icon: Target },
          { label: 'Завершено', value: `${completedTasks.length}/${campaignTasks.length}`, icon: CheckCircle2 },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <stat.icon className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Progress */}
      {campaign.status === 'active' && (
        <Card>
          <CardHeader>
            <CardTitle>Прогресс кампании</CardTitle>
            <CardDescription>
              {campaign.startDate && `Начало: ${campaign.startDate.toLocaleDateString('ru-RU')}`}
              {campaign.endDate && ` · Окончание: ${campaign.endDate.toLocaleDateString('ru-RU')}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Выполнено</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tasks */}
      <Card>
        <CardHeader>
          <CardTitle>Посты кампании</CardTitle>
          <CardDescription>
            {pendingTasks.length > 0 && `${pendingTasks.length} на проверке`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {campaignTasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Нет постов в этой кампании
            </div>
          ) : (
            <div className="space-y-3">
              {campaignTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-secondary/50 cursor-pointer transition-colors"
                  onClick={() => task.packId && router.push(`/app/packs/${task.packId}`)}
                >
                  <div className="flex items-center gap-3">
                    {task.status === 'published' || task.status === 'scheduled' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : task.status === 'needs_approval' ? (
                      <Clock className="h-5 w-5 text-amber-500" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />
                    )}
                    <div>
                      <p className="font-medium">{task.topic}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(task.dateTime).toLocaleDateString('ru-RU', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="capitalize text-xs">
                      {task.type.replace('_', ' ')}
                    </Badge>
                    <StatusBadge status={task.status} size="sm" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
