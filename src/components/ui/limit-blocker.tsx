'use client';

import { useRouter } from 'next/navigation';
import { AlertTriangle, Zap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface LimitWarningProps {
  type: 'posts' | 'visuals' | 'campaigns' | 'variations';
  used: number;
  limit: number;
  className?: string;
}

export function LimitWarning({ type, used, limit, className }: LimitWarningProps) {
  const router = useRouter();
  const percentage = (used / limit) * 100;
  const isLow = percentage > 80;
  const isExhausted = percentage >= 100;

  if (!isLow) return null;

  return (
    <div
      className={cn(
        'flex items-center gap-3 p-3 rounded-lg text-sm',
        isExhausted
          ? 'bg-red-500/10 text-red-600 dark:text-red-400'
          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
        className
      )}
    >
      <AlertTriangle className="h-4 w-4 flex-shrink-0" />
      <span className="flex-1">
        {isExhausted
          ? `You've used all your ${type}. Top up to continue.`
          : `Only ${limit - used} ${type} remaining this period.`}
      </span>
      <Button
        size="sm"
        variant={isExhausted ? 'default' : 'outline'}
        className="gap-1.5"
        onClick={() => router.push('/app/billing/topup')}
      >
        <Zap className="h-3.5 w-3.5" />
        Top-up
      </Button>
    </div>
  );
}

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  type: 'posts' | 'visuals' | 'campaigns' | 'variations';
  currentPlan?: string;
}

export function UpgradeModal({ open, onClose, type, currentPlan = 'free' }: UpgradeModalProps) {
  const router = useRouter();

  const benefits = {
    posts: [
      'Create more content for your audience',
      'Build consistent brand presence',
      'Never miss an opportunity to engage',
    ],
    visuals: [
      'Generate more eye-catching images',
      'A/B test different visual styles',
      'Keep your feed fresh and engaging',
    ],
    campaigns: [
      'Run multiple campaigns simultaneously',
      'Launch product promotions faster',
      'Build social proof with review campaigns',
    ],
    variations: [
      'Test different messaging angles',
      'Find what resonates with your audience',
      'Optimize your content performance',
    ],
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            {type.charAt(0).toUpperCase() + type.slice(1)} Limit Reached
          </DialogTitle>
          <DialogDescription>
            You&apos;ve used all available {type} on your {currentPlan} plan.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm font-medium mb-3">Upgrade to unlock:</p>
          <ul className="space-y-2">
            {benefits[type].map((benefit) => (
              <li key={benefit} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-foreground mt-1.5 flex-shrink-0" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="sm:flex-1">
            Maybe later
          </Button>
          <Button
            onClick={() => {
              onClose();
              router.push('/app/billing/topup');
            }}
            className="gap-2 sm:flex-1"
          >
            <Zap className="h-4 w-4" />
            Top-up {type}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              onClose();
              router.push('/app/billing');
            }}
            className="gap-2 sm:flex-1"
          >
            Upgrade plan
            <ArrowRight className="h-4 w-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface BlurredContentProps {
  children: React.ReactNode;
  locked?: boolean;
  message?: string;
  className?: string;
}

export function BlurredContent({
  children,
  locked = true,
  message = 'Upgrade to unlock this content',
  className,
}: BlurredContentProps) {
  const router = useRouter();

  if (!locked) return <>{children}</>;

  return (
    <div className={cn('relative', className)}>
      <div className="blur-sm pointer-events-none select-none">{children}</div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/60 backdrop-blur-sm rounded-lg">
        <p className="text-sm text-muted-foreground mb-3">{message}</p>
        <Button size="sm" onClick={() => router.push('/app/billing')}>
          <Zap className="h-4 w-4 mr-2" />
          Unlock
        </Button>
      </div>
    </div>
  );
}
