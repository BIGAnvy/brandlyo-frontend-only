'use client';

import { useState, useEffect } from 'react';
import { X, ArrowRight, Sparkles, CheckCircle2, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface OnboardingHintProps {
  id: string;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export function OnboardingHint({
  id,
  title,
  description,
  action,
  position = 'bottom',
  className,
}: OnboardingHintProps) {
  const [dismissed, setDismissed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissedHints = JSON.parse(localStorage.getItem('dismissedHints') || '[]');
    if (!dismissedHints.includes(id)) {
      setIsVisible(true);
    }
  }, [id]);

  const handleDismiss = () => {
    const dismissedHints = JSON.parse(localStorage.getItem('dismissedHints') || '[]');
    localStorage.setItem('dismissedHints', JSON.stringify([...dismissedHints, id]));
    setDismissed(true);
    setTimeout(() => setIsVisible(false), 300);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={cn('relative z-10', className)}
        >
          <Card className="border-violet-500/50 bg-gradient-to-r from-violet-500/10 to-purple-500/10 shadow-lg shadow-violet-500/10">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm">{title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{description}</p>
                  {action && (
                    <Button
                      size="sm"
                      className="mt-3 bg-gradient-to-r from-violet-500 to-purple-600"
                      onClick={action.onClick}
                    >
                      {action.label}
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 -mr-1 -mt-1"
                  onClick={handleDismiss}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface WelcomeModalProps {
  userName?: string;
  onClose: () => void;
  onGetStarted: () => void;
}

export function WelcomeModal({ userName, onClose, onGetStarted }: WelcomeModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-background rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Header with gradient */}
        <div className="relative h-32 bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
          <div className="absolute inset-0 opacity-20">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="welcome-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="white" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#welcome-grid)" />
            </svg>
          </div>
          <div className="relative text-center">
            <div className="h-16 w-16 mx-auto rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-2">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>

        <div className="p-6 text-center">
          <h2 className="text-2xl font-bold mb-2">
            Добро пожаловать{userName ? `, ${userName}` : ''}!
          </h2>
          <p className="text-muted-foreground mb-6">
            Brandlyo — ваш ИИ-помощник для создания контента. Давайте начнём!
          </p>

          <div className="space-y-3 text-left mb-6">
            {[
              'Настройте память бренда',
              'Сгенерируйте первый контент',
              'Просмотрите и одобрите',
              'Экспортируйте и публикуйте',
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center text-xs font-semibold text-violet-600">
                  {i + 1}
                </div>
                <span className="text-sm">{step}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Позже
            </Button>
            <Button onClick={onGetStarted} className="flex-1 bg-gradient-to-r from-violet-500 to-purple-600">
              Начать
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
  className?: string;
}

export function StepIndicator({ steps, currentStep, className }: StepIndicatorProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {steps.map((step, i) => (
        <div key={i} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                'h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                i < currentStep
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white'
                  : i === currentStep
                  ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white'
                  : 'bg-secondary text-muted-foreground'
              )}
            >
              {i < currentStep ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                i + 1
              )}
            </div>
            <span className={cn(
              'text-[10px] mt-1 max-w-[60px] text-center line-clamp-1',
              i <= currentStep ? 'text-foreground' : 'text-muted-foreground'
            )}>
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={cn(
                'h-0.5 w-8 mx-1 transition-colors',
                i < currentStep ? 'bg-emerald-500' : 'bg-border'
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
