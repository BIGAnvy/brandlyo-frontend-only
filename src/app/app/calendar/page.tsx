'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar as CalIcon,
  Plus,
  MoreHorizontal,
  Clock,
  Eye,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { ProgressLoader, EmptyState } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { tasksApi } from '@/lib/mock-api';
import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const DAYS_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const DAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

const taskTypeColors: Record<string, string> = {
  warmup: 'from-blue-400 to-cyan-500',
  sales: 'from-emerald-400 to-teal-500',
  expert: 'from-violet-400 to-purple-500',
  social_proof: 'from-amber-400 to-orange-500',
  promo: 'from-pink-400 to-rose-500',
  educational: 'from-indigo-400 to-blue-500',
};

const taskTypeLabels: Record<string, string> = {
  warmup: 'Прогрев',
  sales: 'Продажи',
  expert: 'Экспертный',
  social_proof: 'Отзывы',
  promo: 'Промо',
  educational: 'Обучение',
};

export default function CalendarPage() {
  const router = useRouter();
  const { currentBrand, tasks, loadTasks } = useApp();
  const [view, setView] = useState<'week' | 'month'>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    if (currentBrand) {
      loadTasks(currentBrand.id);
    }
  }, [currentBrand, loadTasks]);

  const getWeekDays = () => {
    const start = new Date(currentDate);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  };

  const getMonthDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const days: Date[] = [];

    // Previous month days
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      days.push(d);
    }

    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    // Next month days
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push(new Date(year, month + 1, i));
    }

    return days;
  };

  const getTasksForDate = (date: Date) => {
    return tasks.filter((t) => {
      const taskDate = new Date(t.dateTime);
      return taskDate.toDateString() === date.toDateString();
    });
  };

  const navigate = (dir: number) => {
    const newDate = new Date(currentDate);
    if (view === 'week') {
      newDate.setDate(newDate.getDate() + dir * 7);
    } else {
      newDate.setMonth(newDate.getMonth() + dir);
    }
    setCurrentDate(newDate);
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
      toast.success('Контент сгенерирован!');
    } catch {
      toast.error('Ошибка генерации');
    } finally {
      setIsGenerating(false);
    }
  };

  const weekDays = getWeekDays();
  const monthDays = getMonthDays();
  const today = new Date().toDateString();

  const getStatusIcon = (status: string) => {
    if (status === 'ready' || status === 'published' || status === 'scheduled') {
      return <CheckCircle2 className="h-3 w-3" />;
    }
    if (status === 'needs_approval' || status === 'needs_info') {
      return <Clock className="h-3 w-3" />;
    }
    if (status === 'error') {
      return <AlertCircle className="h-3 w-3" />;
    }
    return null;
  };

  // Decorative gradient blob
  const GradientBlob = ({ className }: { className?: string }) => (
    <div className={`absolute rounded-full blur-3xl opacity-10 pointer-events-none ${className}`} />
  );

  return (
    <div className="relative space-y-6">
      {/* Decorative backgrounds */}
      <GradientBlob className="top-0 right-0 w-80 h-80 bg-gradient-to-br from-blue-500 to-cyan-500" />
      <GradientBlob className="bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-violet-500 to-purple-500" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            Контент-календарь
          </h1>
          <p className="text-muted-foreground">Планируйте и управляйте публикациями</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              onClick={handleGenerateWeekly}
              disabled={isGenerating}
              className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white shadow-lg shadow-violet-500/25"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Сгенерировать неделю</span>
              <span className="sm:hidden">Генерировать</span>
            </Button>
          </motion.div>
          <Button variant="outline" onClick={() => router.push('/app/campaigns/new')}>
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Новая кампания</span>
          </Button>
        </div>
      </motion.div>

      {/* Generation progress */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="border-violet-500/50 bg-gradient-to-r from-violet-500/5 to-purple-500/5">
              <CardContent className="py-6">
                <ProgressLoader progress={progress} message={progressMessage} />
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="overflow-hidden">
          <CardHeader className="border-b bg-gradient-to-r from-secondary/50 to-secondary/30 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Navigation */}
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-9 w-9">
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="min-w-[200px] text-center">
                  <h2 className="text-lg font-semibold">
                    {view === 'week' ? (
                      <>
                        {weekDays[0].getDate()} - {weekDays[6].getDate()} {MONTHS[weekDays[0].getMonth()]}
                      </>
                    ) : (
                      <>
                        {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
                      </>
                    )}
                  </h2>
                </div>
                <Button variant="ghost" size="icon" onClick={() => navigate(1)} className="h-9 w-9">
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentDate(new Date())}
                  className="text-sm"
                >
                  Сегодня
                </Button>
                <div className="flex bg-secondary rounded-lg p-1">
                  <button
                    onClick={() => setView('week')}
                    className={cn(
                      'px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                      view === 'week'
                        ? 'bg-background shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Неделя
                  </button>
                  <button
                    onClick={() => setView('month')}
                    className={cn(
                      'px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                      view === 'month'
                        ? 'bg-background shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Месяц
                  </button>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {view === 'week' ? (
              /* Week View */
              <div className="grid grid-cols-7">
                {/* Day headers */}
                {weekDays.map((date, i) => {
                  const isToday = date.toDateString() === today;
                  return (
                    <div
                      key={i}
                      className={cn(
                        'p-3 text-center border-b border-r last:border-r-0',
                        isToday && 'bg-gradient-to-b from-violet-500/10 to-transparent'
                      )}
                    >
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        <span className="hidden sm:inline">{DAYS_FULL[i]}</span>
                        <span className="sm:hidden">{DAYS_SHORT[i]}</span>
                      </p>
                      <p className={cn(
                        'text-xl sm:text-2xl font-bold mt-1',
                        isToday && 'text-violet-500'
                      )}>
                        {date.getDate()}
                      </p>
                      {isToday && (
                        <Badge className="mt-1 bg-violet-500 text-white text-[10px]">
                          Сегодня
                        </Badge>
                      )}
                    </div>
                  );
                })}

                {/* Day content */}
                {weekDays.map((date, i) => {
                  const dayTasks = getTasksForDate(date);
                  const isToday = date.toDateString() === today;
                  return (
                    <div
                      key={`content-${i}`}
                      className={cn(
                        'min-h-[200px] sm:min-h-[300px] p-2 border-r last:border-r-0 transition-colors',
                        isToday && 'bg-gradient-to-b from-violet-500/5 to-transparent'
                      )}
                    >
                      <div className="space-y-2">
                        {dayTasks.map((task) => {
                          const colorClass = taskTypeColors[task.type] || 'from-gray-400 to-gray-500';
                          return (
                            <motion.div
                              key={task.id}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              whileHover={{ scale: 1.02 }}
                              onClick={() => {
                                setSelectedTask(task);
                                if (task.packId) router.push(`/app/packs/${task.packId}`);
                              }}
                              className={cn(
                                'group p-2 sm:p-3 rounded-lg cursor-pointer transition-all relative overflow-hidden',
                                'bg-gradient-to-br shadow-sm hover:shadow-md',
                                colorClass
                              )}
                            >
                              {/* Shine effect */}
                              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

                              <div className="relative">
                                <div className="flex items-start justify-between gap-1">
                                  <p className="text-xs sm:text-sm font-medium text-white line-clamp-2">
                                    {task.topic}
                                  </p>
                                  <div className="text-white/80">
                                    {getStatusIcon(task.status)}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 mt-2">
                                  <Badge variant="secondary" className="bg-white/20 text-white border-0 text-[10px] px-1.5">
                                    {taskTypeLabels[task.type]}
                                  </Badge>
                                </div>
                                <p className="text-[10px] text-white/70 mt-1 hidden sm:block">
                                  {new Date(task.dateTime).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      {dayTasks.length === 0 && (
                        <div className="h-full flex items-center justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Month View */
              <div className="grid grid-cols-7">
                {/* Day headers */}
                {DAYS_SHORT.map((day) => (
                  <div key={day} className="p-2 sm:p-3 text-center border-b text-xs sm:text-sm font-medium text-muted-foreground">
                    {day}
                  </div>
                ))}

                {/* Calendar days */}
                {monthDays.map((date, i) => {
                  const dayTasks = getTasksForDate(date);
                  const isToday = date.toDateString() === today;
                  const isCurrentMonth = date.getMonth() === currentDate.getMonth();

                  return (
                    <div
                      key={i}
                      className={cn(
                        'min-h-[80px] sm:min-h-[120px] p-1 sm:p-2 border-b border-r transition-colors',
                        i % 7 === 6 && 'border-r-0',
                        !isCurrentMonth && 'bg-secondary/30',
                        isToday && 'bg-gradient-to-br from-violet-500/10 to-purple-500/5'
                      )}
                    >
                      <div className={cn(
                        'text-xs sm:text-sm font-medium mb-1',
                        !isCurrentMonth && 'text-muted-foreground/50',
                        isToday && 'text-violet-500 font-bold'
                      )}>
                        {date.getDate()}
                      </div>

                      <div className="space-y-1">
                        {dayTasks.slice(0, 2).map((task) => {
                          const colorClass = taskTypeColors[task.type] || 'from-gray-400 to-gray-500';
                          return (
                            <motion.div
                              key={task.id}
                              whileHover={{ scale: 1.05 }}
                              onClick={() => task.packId && router.push(`/app/packs/${task.packId}`)}
                              className={cn(
                                'px-1.5 py-0.5 rounded text-[10px] sm:text-xs text-white cursor-pointer truncate',
                                'bg-gradient-to-r shadow-sm',
                                colorClass
                              )}
                            >
                              {task.topic}
                            </motion.div>
                          );
                        })}
                        {dayTasks.length > 2 && (
                          <div className="text-[10px] text-muted-foreground pl-1">
                            +{dayTasks.length - 2}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex flex-wrap gap-3 justify-center"
      >
        {Object.entries(taskTypeLabels).map(([type, label]) => (
          <div key={type} className="flex items-center gap-2">
            <div className={cn(
              'h-3 w-3 rounded-full bg-gradient-to-br',
              taskTypeColors[type]
            )} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </motion.div>

      {/* Empty state */}
      {tasks.length === 0 && !isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-dashed">
            <CardContent className="py-12">
              <div className="text-center">
                <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center mb-4">
                  <CalIcon className="h-8 w-8 text-violet-500" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Нет запланированных публикаций</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Сгенерируйте недельный контент, чтобы заполнить календарь готовыми публикациями
                </p>
                <Button onClick={handleGenerateWeekly} size="lg" className="bg-gradient-to-r from-violet-500 to-purple-600">
                  <Sparkles className="h-5 w-5 mr-2" />
                  Сгенерировать контент
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
