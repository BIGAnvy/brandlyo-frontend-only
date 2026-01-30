'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, Grid3X3, List, Image, FileText, Download, Copy, Eye, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState, PackListSkeleton } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import type { Pack, TaskType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function LibraryPage() {
  const router = useRouter();
  const { packs, loadPacks, currentBrand, tasks } = useApp();
  const { t } = useI18n();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (currentBrand) {
        setIsLoading(true);
        try {
          await loadPacks(currentBrand.id);
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadData();
  }, [currentBrand, loadPacks]);

  const getTaskForPack = (pack: Pack) => tasks.find((t) => t.id === pack.taskId);

  const filteredPacks = packs.filter((pack) => {
    const task = getTaskForPack(pack);
    const matchesSearch = pack.postMain.toLowerCase().includes(search.toLowerCase()) ||
      (task?.topic.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchesType = typeFilter === 'all' || task?.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || pack.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Скопировано!');
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      warmup: 'Прогрев',
      sales: 'Продажи',
      expert: 'Экспертный',
      social_proof: 'Отзывы',
      promo: 'Промо',
      educational: 'Обучение',
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('library')}</h1>
          <p className="text-muted-foreground">{t('allContentPacks')}</p>
        </div>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('searchContent')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Тип" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allTypes')}</SelectItem>
              <SelectItem value="warmup">{t('warmup')}</SelectItem>
              <SelectItem value="sales">{t('sales')}</SelectItem>
              <SelectItem value="expert">{t('expert')}</SelectItem>
              <SelectItem value="social_proof">{t('social_proof')}</SelectItem>
              <SelectItem value="promo">{t('promo')}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Статус" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allStatuses')}</SelectItem>
              <SelectItem value="ready">{t('ready')}</SelectItem>
              <SelectItem value="approved">{t('approved')}</SelectItem>
              <SelectItem value="exported">{t('exported')}</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex border rounded-lg">
            <Button variant={view === 'grid' ? 'secondary' : 'ghost'} size="icon" onClick={() => setView('grid')}>
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button variant={view === 'list' ? 'secondary' : 'ghost'} size="icon" onClick={() => setView('list')}>
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <PackListSkeleton />
      ) : filteredPacks.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-8 w-8 text-violet-500" />}
          title={t('noContentFound')}
          description={search ? t('tryDifferentSearch') : t('generateContentToSee')}
          variant="gradient"
          action={
            !search && (
              <Button onClick={() => router.push('/app/workspace')}>
                <Sparkles className="h-4 w-4 mr-2" />
                {t('generateContent')}
              </Button>
            )
          }
        />
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredPacks.map((pack, index) => {
            const task = getTaskForPack(pack);
            const visual = pack.visuals.find((v) => v.status === 'ready');
            return (
              <motion.div
                key={pack.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <Card className="group overflow-hidden cursor-pointer hover:shadow-lg transition-all" onClick={() => router.push(`/app/packs/${pack.id}`)}>
                  <div className="aspect-video relative bg-secondary">
                    {visual?.url ? (
                      <img src={visual.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Image className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); router.push(`/app/packs/${pack.id}`); }}>
                        <Eye className="h-4 w-4 mr-1" /> {t('view')}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); copyToClipboard(pack.postMain); }}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <StatusBadge status={pack.status} size="sm" className="absolute top-2 right-2" />
                  </div>
                  <CardContent className="p-3">
                    <p className="text-sm font-medium line-clamp-1">{task?.topic || 'Без названия'}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{pack.postMain}</p>
                    <div className="flex items-center gap-2 mt-2">
                      {task && <Badge variant="outline" className="text-[10px]">{getTypeLabel(task.type)}</Badge>}
                      <span className="text-[10px] text-muted-foreground ml-auto">{pack.visuals.length} визуалов</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredPacks.map((pack, index) => {
            const task = getTaskForPack(pack);
            return (
              <motion.div
                key={pack.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="flex items-center gap-4 p-4 rounded-xl border border-border hover:bg-secondary/30 transition-colors cursor-pointer"
                onClick={() => router.push(`/app/packs/${pack.id}`)}
              >
                <div className="h-16 w-16 rounded-lg bg-secondary flex-shrink-0 overflow-hidden">
                  {pack.visuals[0]?.url ? (
                    <img src={pack.visuals[0].url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Image className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{task?.topic || 'Без названия'}</span>
                    <StatusBadge status={pack.status} size="sm" />
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1">{pack.postMain}</p>
                </div>
                <div className="flex items-center gap-2">
                  {task && <Badge variant="outline">{getTypeLabel(task.type)}</Badge>}
                  <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); copyToClipboard(pack.postMain); }}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
