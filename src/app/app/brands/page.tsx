'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Building2, Globe, Users, Target, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { motion } from 'framer-motion';

export default function BrandsPage() {
  const router = useRouter();
  const { brands, loadBrands, isLoading } = useApp();
  const { t } = useI18n();

  useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  const getToneLabel = (tone: string) => {
    const labels: Record<string, string> = {
      formal: 'Формальный',
      informal: 'Неформальный',
      bold: 'Смелый',
      neutral: 'Нейтральный',
      friendly: 'Дружелюбный',
      professional: 'Профессиональный',
    };
    return labels[tone] || tone;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('brands')}</h1>
          <p className="text-muted-foreground">
            {t('manageBrands')}
          </p>
        </div>
        <Button onClick={() => router.push('/app/brands/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          {t('addBrand')}
        </Button>
      </motion.div>

      {/* Brands Grid */}
      {brands.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-12 w-12 text-violet-500" />}
          title={t('noBrandsYet')}
          description={t('createFirstBrand')}
          variant="gradient"
          action={
            <Button onClick={() => router.push('/app/brands/new')}>
              <Plus className="h-4 w-4 mr-2" />
              {t('createYourFirstBrand')}
            </Button>
          }
          className="min-h-[400px]"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4 }}
            >
              <Card
                className="group cursor-pointer card-hover h-full"
                onClick={() => router.push(`/app/brands/${brand.id}`)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <Avatar className="h-12 w-12">
                      {brand.assets.find(a => a.type === 'logo') ? (
                        <AvatarImage src={brand.assets.find(a => a.type === 'logo')?.url} />
                      ) : null}
                      <AvatarFallback className="text-lg bg-foreground text-background">
                        {brand.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <StatusBadge status={brand.memoryStatus} size="sm" />
                  </div>
                  <CardTitle className="mt-3">{brand.name}</CardTitle>
                  <CardDescription>{brand.category}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Quick stats */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-secondary/50">
                      <div className="text-lg font-semibold">{brand.usp.length}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{t('usps')}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary/50">
                      <div className="text-lg font-semibold">{brand.audiences.length}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{t('audiences')}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary/50">
                      <div className="text-lg font-semibold">{brand.offers.length}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{t('offers')}</div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="space-y-2 text-sm">
                    {brand.websiteUrl && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Globe className="h-4 w-4" />
                        <span className="truncate">{brand.websiteUrl}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Target className="h-4 w-4" />
                      <span className="capitalize">{getToneLabel(brand.tone)} {t('tone').toLowerCase()}</span>
                    </div>
                  </div>

                  {/* View button */}
                  <Button variant="ghost" className="w-full group-hover:bg-secondary">
                    {t('viewBrandKit')}
                    <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {/* Add new brand card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: brands.length * 0.05 }}
          >
            <Card
              className="border-dashed cursor-pointer hover:border-foreground/50 transition-colors flex items-center justify-center min-h-[300px]"
              onClick={() => router.push('/app/brands/new')}
            >
              <div className="text-center p-6">
                <div className="mx-auto w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
                  <Plus className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="font-medium">{t('addNewBrand')}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Создать ещё один бренд
                </p>
              </div>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
}
