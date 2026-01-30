'use client';

import { useRouter } from 'next/navigation';
import { Sparkles, ArrowRight, Check, Zap, Calendar, BarChart3, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { I18nProvider, useI18n } from '@/lib/i18n';

const features = [
  { icon: Building2, titleKey: 'brandMemoryFeature', descKey: 'brandMemoryDesc' },
  { icon: Calendar, titleKey: 'weeklyContentFeature', descKey: 'weeklyContentDesc' },
  { icon: Zap, titleKey: 'campaignPacksFeature', descKey: 'campaignPacksDesc' },
  { icon: BarChart3, titleKey: 'learningLoopFeature', descKey: 'learningLoopDesc' },
];

const benefitKeys = ['postsOnAutopilot', 'aiVisualsIncluded', 'noMarketingExpertise'];

const workflowSteps = [
  'brandMemory', 'strategy', 'contentPlanning', 'packGeneration', 'review', 'export', 'resultsTracking'
];

function LandingContent() {
  const router = useRouter();
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b border-border"
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <motion.div
            className="flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
          >
            <div className="h-8 w-8 rounded-lg bg-foreground flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-background" />
            </div>
            <span className="text-lg font-semibold">Brandlyo</span>
          </motion.div>
          <div className="flex items-center gap-4">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="ghost" onClick={() => router.push('/auth/sign-in')}>
                {t('signIn')}
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button onClick={() => router.push('/auth/sign-up')}>
                {t('startFree')}
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="py-20 px-4 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Badge variant="secondary" className="mb-4">
              {t('aiPoweredContentOps')}
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6"
          >
            {t('yourPocketMarketer')}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
          >
            {t('brandlyoGenerates')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" onClick={() => router.push('/auth/sign-up')} className="gap-2">
                {t('startFreeTrial')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" variant="outline" onClick={() => router.push('/app')}>
                {t('viewDemo')}
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-4 mt-8 text-sm text-muted-foreground"
          >
            {benefitKeys.map((key, index) => (
              <motion.div
                key={key}
                className="flex items-center gap-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
              >
                <Check className="h-4 w-4 text-emerald-500" />
                {t(key as 'postsOnAutopilot' | 'aiVisualsIncluded' | 'noMarketingExpertise')}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-secondary/30">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">{t('howItWorks')}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('setUpOnceGetForever')}
            </p>
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.titleKey}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  className="p-6 rounded-xl bg-background border border-border cursor-default"
                >
                  <motion.div
                    className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center mb-4"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <Icon className="h-6 w-6" />
                  </motion.div>
                  <h3 className="font-semibold mb-2">
                    {t(feature.titleKey as 'brandMemoryFeature' | 'weeklyContentFeature' | 'campaignPacksFeature' | 'learningLoopFeature')}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t(feature.descKey as 'brandMemoryDesc' | 'weeklyContentDesc' | 'campaignPacksDesc' | 'learningLoopDesc')}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold mb-4">{t('theWeeklyLoop')}</h2>
            <p className="text-muted-foreground mb-12">
              {t('contentPipelineRuns')}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-wrap justify-center gap-4"
          >
            {workflowSteps.map((step, i) => (
              <motion.div
                key={step}
                className="flex items-center gap-2"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: 0.3 + i * 0.08 }}
              >
                <motion.div
                  className="px-4 py-2 rounded-full bg-secondary text-sm font-medium"
                  whileHover={{ scale: 1.05, backgroundColor: 'hsl(var(--foreground))', color: 'hsl(var(--background))' }}
                  transition={{ duration: 0.2 }}
                >
                  {t(step as 'brandMemory' | 'strategy' | 'contentPlanning' | 'packGeneration' | 'review' | 'export' | 'resultsTracking')}
                </motion.div>
                {i < workflowSteps.length - 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: 0.4 + i * 0.08 }}
                  >
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </motion.div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="py-20 px-4 bg-foreground text-background"
      >
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-3xl font-bold mb-4"
          >
            {t('readyToAutomate')}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-lg opacity-80 mb-8"
          >
            {t('joinBusinesses')}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              size="lg"
              variant="secondary"
              onClick={() => router.push('/auth/sign-up')}
              className="gap-2"
            >
              <Sparkles className="h-4 w-4" />
              {t('startFreeTrial')}
            </Button>
          </motion.div>
        </div>
      </motion.section>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="border-t border-border py-8 px-4"
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <motion.div
            className="flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
          >
            <div className="h-6 w-6 rounded bg-foreground flex items-center justify-center">
              <Sparkles className="h-3 w-3 text-background" />
            </div>
            <span className="font-medium">Brandlyo</span>
          </motion.div>
          <p className="text-sm text-muted-foreground">
            2026 Brandlyo. {t('aiPoweredContentOps')}.
          </p>
        </div>
      </motion.footer>
    </div>
  );
}

export default function LandingPage() {
  return (
    <I18nProvider>
      <LandingContent />
    </I18nProvider>
  );
}
