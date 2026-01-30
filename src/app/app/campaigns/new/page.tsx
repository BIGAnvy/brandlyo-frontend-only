'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Megaphone, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ProgressLoader } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { campaignsApi } from '@/lib/mock-api';
import type { Campaign } from '@/lib/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const campaignTypes = [
  { value: 'product_launch', label: 'Запуск продукта', icon: '🚀', description: 'Анонс нового продукта' },
  { value: 'promotion', label: 'Промо-акция', icon: '🎯', description: 'Стимулирование продаж' },
  { value: 'social_proof', label: 'Отзывы', icon: '⭐', description: 'Укрепление доверия' },
  { value: 'custom', label: 'Своя кампания', icon: '✨', description: 'Настройте под себя' },
];

type Step = 'type' | 'details' | 'generating' | 'preview';

const stepLabels = ['Тип', 'Детали', 'Генерация', 'Превью'];

export default function NewCampaignPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentBrand, createCampaign } = useApp();
  const { t } = useI18n();
  const [step, setStep] = useState<Step>(searchParams.get('type') ? 'details' : 'type');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [formData, setFormData] = useState<Partial<Campaign>>({
    type: (searchParams.get('type') as Campaign['type']) || 'custom',
    name: '',
    goal: '',
    durationDays: 7,
    intensity: 'medium',
  });
  const [generatedTasks, setGeneratedTasks] = useState<any[]>([]);

  const handleGenerate = async () => {
    if (!formData.name || !formData.goal) {
      toast.error('Заполните все поля');
      return;
    }
    setStep('generating');
    try {
      const campaign = await createCampaign({
        ...formData,
        brandId: currentBrand?.id,
      });
      const tasks = await campaignsApi.generateCampaignTasks(campaign.id, (p, m) => {
        setProgress(p);
        setProgressMessage(m);
      });
      setGeneratedTasks(tasks);
      setStep('preview');
    } catch {
      toast.error('Ошибка генерации');
      setStep('details');
    }
  };

  const handleLaunch = async () => {
    toast.success('Кампания запущена!');
    router.push('/app/campaigns');
  };

  const steps = ['type', 'details', 'generating', 'preview'] as const;
  const currentStepIndex = steps.indexOf(step);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <Button variant="ghost" size="icon" onClick={() => router.push('/app/campaigns')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('newCampaign')}</h1>
          <p className="text-muted-foreground">{t('createTargetedCampaign')}</p>
        </div>
      </motion.div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={cn(
              'h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
              step === s ? 'bg-foreground text-background' :
              i < currentStepIndex ? 'bg-emerald-500 text-white' :
              'bg-secondary text-muted-foreground'
            )}>
              {i < currentStepIndex ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            {i < 3 && (
              <div className={cn(
                'w-8 sm:w-12 h-0.5 mx-1 transition-colors',
                i < currentStepIndex ? 'bg-emerald-500' : 'bg-border'
              )} />
            )}
          </div>
        ))}
      </div>

      {step === 'type' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>{t('campaignType')}</CardTitle>
              <CardDescription>{t('chooseCampaignTemplate')}</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v as Campaign['type'] })}
                className="grid grid-cols-2 gap-4"
              >
                {campaignTypes.map((type) => (
                  <Label
                    key={type.value}
                    htmlFor={type.value}
                    className={cn(
                      'flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer transition-all',
                      formData.type === type.value
                        ? 'border-foreground bg-secondary'
                        : 'border-border hover:border-foreground/50'
                    )}
                  >
                    <RadioGroupItem value={type.value} id={type.value} className="sr-only" />
                    <span className="text-3xl mb-2">{type.icon}</span>
                    <span className="font-medium">{type.label}</span>
                    <span className="text-xs text-muted-foreground text-center">{type.description}</span>
                  </Label>
                ))}
              </RadioGroup>
              <div className="flex justify-end mt-6">
                <Button onClick={() => setStep('details')}>
                  {t('next')}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {step === 'details' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>{t('campaignDetails')}</CardTitle>
              <CardDescription>{t('configureYourCampaign')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('campaignName')}</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="например, Зимняя распродажа 2026"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('goal')}</Label>
                <Textarea
                  value={formData.goal}
                  onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                  placeholder={t('whatToAchieve')}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('durationDays')}</Label>
                  <Select
                    value={String(formData.durationDays)}
                    onValueChange={(v) => setFormData({ ...formData, durationDays: Number(v) })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 дней</SelectItem>
                      <SelectItem value="14">14 дней</SelectItem>
                      <SelectItem value="21">21 день</SelectItem>
                      <SelectItem value="30">30 дней</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('intensity')}</Label>
                  <Select
                    value={formData.intensity}
                    onValueChange={(v) => setFormData({ ...formData, intensity: v as Campaign['intensity'] })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">{t('low')} (3-4 {t('postsPerWeek')})</SelectItem>
                      <SelectItem value="medium">{t('medium')} (5-7 {t('postsPerWeek')})</SelectItem>
                      <SelectItem value="high">{t('high')} ({t('dailyPosts')})</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep('type')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('back')}
                </Button>
                <Button onClick={handleGenerate}>
                  <Sparkles className="h-4 w-4 mr-2" />
                  {t('generate')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {step === 'generating' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>{t('generatingCampaign')}</CardTitle>
            </CardHeader>
            <CardContent className="py-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center animate-pulse">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">Создаём кампанию</h3>
                  <p className="text-sm text-muted-foreground">{progressMessage}</p>
                </div>
              </div>
              <ProgressLoader progress={progress} message={progressMessage} />
            </CardContent>
          </Card>
        </motion.div>
      )}

      {step === 'preview' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>{t('campaignPreview')}</CardTitle>
              <CardDescription>{generatedTasks.length} {t('postsGenerated')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="font-medium">{t('campaignReady')}</span>
              </div>
              <div className="space-y-2">
                {generatedTasks.slice(0, 5).map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-3 rounded-xl border border-border hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{task.topic}</span>
                      <span className="text-sm text-muted-foreground">
                        {new Date(task.dateTime).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  </motion.div>
                ))}
                {generatedTasks.length > 5 && (
                  <p className="text-sm text-muted-foreground text-center">
                    +{generatedTasks.length - 5} {t('morePosts')}
                  </p>
                )}
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep('details')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('edit')}
                </Button>
                <Button onClick={handleLaunch}>
                  <Megaphone className="h-4 w-4 mr-2" />
                  {t('launchCampaign')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
