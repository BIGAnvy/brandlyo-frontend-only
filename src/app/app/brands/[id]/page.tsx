'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Globe,
  Target,
  Users,
  Tag,
  Shield,
  Image,
  FileText,
  Plus,
  RefreshCw,
  CheckCircle2,
  Upload,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { StatusBadge } from '@/components/ui/status-badge';
import { ProgressLoader, LoadingPage } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { brandsApi } from '@/lib/mock-api';
import type { Brand, ToneOfVoice } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function BrandDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { updateBrand, deleteBrand } = useApp();
  const { t } = useI18n();
  const [brand, setBrand] = useState<Brand | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedBrand, setEditedBrand] = useState<Partial<Brand>>({});
  const [regeneratingSection, setRegeneratingSection] = useState<string | null>(null);
  const [regenerationProgress, setRegenerationProgress] = useState(0);

  useEffect(() => {
    async function loadBrand() {
      setIsLoading(true);
      try {
        const brandData = await brandsApi.getById(id);
        setBrand(brandData || null);
        setEditedBrand(brandData || {});
      } finally {
        setIsLoading(false);
      }
    }
    loadBrand();
  }, [id]);

  const getToneLabel = (tone: string) => {
    const labels: Record<string, string> = {
      formal: t('formal'),
      informal: t('informal'),
      bold: t('bold'),
      neutral: t('neutral'),
      friendly: t('friendly'),
      professional: t('professional'),
    };
    return labels[tone] || tone;
  };

  const handleSave = async () => {
    if (!brand) return;
    try {
      await updateBrand(brand.id, editedBrand);
      setBrand({ ...brand, ...editedBrand });
      setIsEditing(false);
      toast.success('Бренд обновлён!');
    } catch {
      toast.error('Ошибка обновления бренда');
    }
  };

  const handleDelete = async () => {
    if (!brand) return;
    try {
      await deleteBrand(brand.id);
      toast.success('Бренд удалён');
      router.push('/app/brands');
    } catch {
      toast.error('Ошибка удаления бренда');
    }
  };

  const handleRegenerateSection = async (section: 'usp' | 'audiences' | 'tone' | 'constraints') => {
    if (!brand) return;
    setRegeneratingSection(section);
    setRegenerationProgress(0);

    const interval = setInterval(() => {
      setRegenerationProgress(prev => Math.min(prev + 10, 90));
    }, 200);

    try {
      const updated = await brandsApi.regenerateSection(brand.id, section);
      setBrand(updated);
      setRegenerationProgress(100);
      const sectionNames: Record<string, string> = {
        usp: 'УТП',
        audiences: 'Аудитории',
        tone: 'Тон',
        constraints: 'Ограничения',
      };
      toast.success(`${sectionNames[section]} перегенерированы`);
    } catch {
      toast.error('Ошибка регенерации');
    } finally {
      clearInterval(interval);
      setTimeout(() => {
        setRegeneratingSection(null);
        setRegenerationProgress(0);
      }, 500);
    }
  };

  if (isLoading) return <LoadingPage message="Загрузка бренда..." />;
  if (!brand) return <div>Бренд не найден</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/app/brands')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Avatar className="h-12 w-12">
            <AvatarFallback className="text-lg bg-foreground text-background">
              {brand.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{brand.name}</h1>
              <StatusBadge status={brand.memoryStatus} />
            </div>
            <p className="text-muted-foreground">{brand.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                {t('cancel')}
              </Button>
              <Button onClick={handleSave}>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                {t('saveChanges')}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Edit2 className="h-4 w-4 mr-2" />
                {t('edit')}
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('deleteThisBrand')}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t('deleteWarning')}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">
                      {t('delete')}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">{t('overview')}</TabsTrigger>
          <TabsTrigger value="memory">{t('brandMemory')}</TabsTrigger>
          <TabsTrigger value="assets">{t('assets')}</TabsTrigger>
          <TabsTrigger value="offers">{t('offers')}</TabsTrigger>
          <TabsTrigger value="history">{t('history')}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>{t('basicInfo')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('brandName')}</label>
                      <Input
                        value={editedBrand.name || ''}
                        onChange={(e) => setEditedBrand({ ...editedBrand, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('websiteUrl')}</label>
                      <Input
                        value={editedBrand.websiteUrl || ''}
                        onChange={(e) => setEditedBrand({ ...editedBrand, websiteUrl: e.target.value })}
                        placeholder="https://"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('describeYourBusiness')}</label>
                      <Textarea
                        value={editedBrand.description || ''}
                        onChange={(e) => setEditedBrand({ ...editedBrand, description: e.target.value })}
                        rows={3}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-sm">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span>{brand.websiteUrl || 'Сайт не указан'}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {brand.description || 'Описание не добавлено'}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Tone of Voice */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{t('toneOfVoice')}</CardTitle>
                {!isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRegenerateSection('tone')}
                    disabled={regeneratingSection === 'tone'}
                  >
                    <RefreshCw className={cn('h-4 w-4', regeneratingSection === 'tone' && 'animate-spin')} />
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {regeneratingSection === 'tone' ? (
                  <ProgressLoader progress={regenerationProgress} message="Анализ тона..." />
                ) : isEditing ? (
                  <Select
                    value={editedBrand.tone}
                    onValueChange={(value: ToneOfVoice) => setEditedBrand({ ...editedBrand, tone: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="formal">{t('formal')}</SelectItem>
                      <SelectItem value="informal">{t('informal')}</SelectItem>
                      <SelectItem value="bold">{t('bold')}</SelectItem>
                      <SelectItem value="neutral">{t('neutral')}</SelectItem>
                      <SelectItem value="friendly">{t('friendly')}</SelectItem>
                      <SelectItem value="professional">{t('professional')}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-muted-foreground" />
                    <Badge variant="secondary" className="text-sm capitalize">
                      {getToneLabel(brand.tone)}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* USPs */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('uniqueSellingPoints')}</CardTitle>
                <CardDescription>{t('coreValueProps')}</CardDescription>
              </div>
              {!isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRegenerateSection('usp')}
                  disabled={regeneratingSection === 'usp'}
                >
                  <RefreshCw className={cn('h-4 w-4 mr-2', regeneratingSection === 'usp' && 'animate-spin')} />
                  {t('regenerate')}
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {regeneratingSection === 'usp' ? (
                <ProgressLoader progress={regenerationProgress} message="Генерация УТП..." />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {brand.usp.map((usp, index) => (
                    <Badge key={index} variant="secondary" className="py-1.5 px-3">
                      {usp}
                      {isEditing && (
                        <button
                          className="ml-2 hover:text-red-500"
                          onClick={() => {
                            const newUsp = [...(editedBrand.usp || brand.usp)];
                            newUsp.splice(index, 1);
                            setEditedBrand({ ...editedBrand, usp: newUsp });
                          }}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </Badge>
                  ))}
                  {isEditing && (
                    <Button variant="outline" size="sm" onClick={() => {
                      const newUsp = prompt('Введите новое УТП:');
                      if (newUsp) {
                        setEditedBrand({
                          ...editedBrand,
                          usp: [...(editedBrand.usp || brand.usp), newUsp],
                        });
                      }
                    }}>
                      <Plus className="h-4 w-4 mr-1" />
                      Добавить УТП
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Audiences */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('targetAudiences')}</CardTitle>
                <CardDescription>{t('segmentsCreatingFor')}</CardDescription>
              </div>
              {!isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRegenerateSection('audiences')}
                  disabled={regeneratingSection === 'audiences'}
                >
                  <RefreshCw className={cn('h-4 w-4 mr-2', regeneratingSection === 'audiences' && 'animate-spin')} />
                  {t('regenerate')}
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {regeneratingSection === 'audiences' ? (
                <ProgressLoader progress={regenerationProgress} message="Анализ аудиторий..." />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {brand.audiences.map((audience) => (
                    <motion.div
                      key={audience.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-lg border border-border"
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                          <Users className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{audience.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{audience.description}</p>
                          {audience.painPoints.length > 0 && (
                            <div className="mt-2">
                              <span className="text-xs text-muted-foreground">Боли:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {audience.painPoints.map((point, i) => (
                                  <Badge key={i} variant="outline" className="text-xs">
                                    {point}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Constraints */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('constraints')}</CardTitle>
                <CardDescription>{t('whatCannotBeClaimed')}</CardDescription>
              </div>
              {!isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRegenerateSection('constraints')}
                  disabled={regeneratingSection === 'constraints'}
                >
                  <RefreshCw className={cn('h-4 w-4 mr-2', regeneratingSection === 'constraints' && 'animate-spin')} />
                  {t('regenerate')}
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {regeneratingSection === 'constraints' ? (
                <ProgressLoader progress={regenerationProgress} message="Анализ ограничений..." />
              ) : (
                <div className="space-y-2">
                  {brand.constraints.map((constraint, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm">
                      <Shield className="h-4 w-4 text-amber-500 mt-0.5" />
                      <span>{constraint}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="memory" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('brandMemoryStatus')}</CardTitle>
              <CardDescription>
                {t('brandMemoryDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                <StatusBadge status={brand.memoryStatus} />
                <div>
                  <p className="font-medium">
                    {brand.memoryStatus === 'ready'
                      ? t('memoryReady')
                      : brand.memoryStatus === 'processing'
                      ? t('buildingMemory')
                      : t('memoryNeedsUpdate')}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t('lastUpdated')}: {new Date(brand.updatedAt).toLocaleDateString('ru-RU')}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">{t('memorySections')}</h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { name: t('uniqueSellingPoints'), count: brand.usp.length, status: 'ready' },
                    { name: t('targetAudiences'), count: brand.audiences.length, status: 'ready' },
                    { name: t('toneOfVoice'), count: 1, status: 'ready' },
                    { name: t('constraints'), count: brand.constraints.length, status: 'ready' },
                    { name: t('offers'), count: brand.offers.length, status: brand.offers.length > 0 ? 'ready' : 'needs_update' },
                    { name: t('assets'), count: brand.assets.length, status: brand.assets.length > 0 ? 'ready' : 'needs_update' },
                  ].map((section) => (
                    <div key={section.name} className="flex items-center justify-between p-3 rounded-lg border border-border">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className={cn(
                          'h-4 w-4',
                          section.status === 'ready' ? 'text-emerald-500' : 'text-amber-500'
                        )} />
                        <span className="text-sm">{section.name}</span>
                      </div>
                      <Badge variant="secondary">{section.count}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assets" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('brandAssets')}</CardTitle>
              <CardDescription>{t('brandAssetsDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {brand.assets.map((asset) => (
                  <motion.div
                    key={asset.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="group relative aspect-video rounded-lg overflow-hidden border border-border"
                  >
                    <img
                      src={asset.url}
                      alt={asset.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="text-white text-center">
                        <p className="font-medium">{asset.name}</p>
                        <Badge variant="secondary" className="mt-1 capitalize">{asset.type}</Badge>
                      </div>
                    </div>
                  </motion.div>
                ))}
                <div className="aspect-video rounded-lg border border-dashed border-border flex items-center justify-center cursor-pointer hover:border-foreground/50 transition-colors">
                  <div className="text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{t('uploadNewAsset')}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="offers" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('offersAndPromos')}</CardTitle>
                <CardDescription>{t('activeOffers')}</CardDescription>
              </div>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                {t('addOffer')}
              </Button>
            </CardHeader>
            <CardContent>
              {brand.offers.length === 0 ? (
                <div className="text-center py-8">
                  <Tag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">{t('noOffersYet')}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {brand.offers.map((offer) => (
                    <motion.div
                      key={offer.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-lg border border-border"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{offer.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{offer.description}</p>
                        </div>
                        {offer.price && (
                          <Badge variant="secondary">{offer.price}</Badge>
                        )}
                      </div>
                      {offer.benefits.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {offer.benefits.map((benefit, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {benefit}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('activityHistory')}</CardTitle>
              <CardDescription>{t('recentChanges')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: t('brandMemoryUpdated'), date: brand.updatedAt },
                  { action: t('brandCreated'), date: brand.createdAt },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 text-sm"
                  >
                    <div className="h-2 w-2 rounded-full bg-foreground" />
                    <span>{item.action}</span>
                    <span className="text-muted-foreground ml-auto">
                      {new Date(item.date).toLocaleDateString('ru-RU')}
                    </span>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
