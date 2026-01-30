'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Calendar, Lock, Sparkles, Check, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BlurredContent } from '@/components/ui/limit-blocker';

const previewTasks = [
  { day: 'Mon', topic: 'Behind the scenes at our workshop', type: 'warmup', locked: false },
  { day: 'Wed', topic: 'Winter check-up promotion', type: 'sales', locked: false },
  { day: 'Fri', topic: '5 signs your brakes need attention', type: 'expert', locked: false },
  { day: 'Mon', topic: 'Customer success story', type: 'social_proof', locked: true },
  { day: 'Wed', topic: 'Special weekend offer', type: 'promo', locked: true },
  { day: 'Fri', topic: 'Maintenance tips for spring', type: 'educational', locked: true },
];

const previewPacks = [
  {
    id: 1,
    topic: 'Behind the scenes at our workshop',
    preview: 'Ever wondered what happens behind the scenes at a professional auto shop? Today we\'re giving you an exclusive look...',
    locked: false,
  },
  {
    id: 2,
    topic: 'Winter check-up promotion',
    preview: 'Winter is coming! Don\'t let the cold catch you off guard. Our comprehensive winter check-up package includes...',
    locked: false,
  },
  {
    id: 3,
    topic: '5 signs your brakes need attention',
    preview: 'Your brakes are literally a life-saver. Here are 5 warning signs that shouldn\'t be ignored...',
    locked: true,
  },
];

export default function PlanPreviewPage() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'starter'>('starter');

  const handleStart = () => {
    router.push('/app');
  };

  return (
    <div className="min-h-screen bg-background p-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-10 w-10 rounded-xl bg-foreground flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-background" />
          </div>
          <span className="text-2xl font-semibold tracking-tight">Brandlyo</span>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className="h-2 w-8 rounded-full bg-foreground" />
          ))}
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Your 2-week content plan is ready!</h1>
          <p className="text-muted-foreground">
            Here&apos;s what your first two weeks of content will look like
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          {/* Calendar Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Content Calendar
              </CardTitle>
              <CardDescription>Your scheduled posts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {previewTasks.map((task, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg border border-border ${task.locked ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-muted-foreground w-10">
                          {task.day}
                        </span>
                        <span className={task.locked ? 'blur-sm' : ''}>{task.topic}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs capitalize">
                          {task.type.replace('_', ' ')}
                        </Badge>
                        {task.locked && <Lock className="h-4 w-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Content Packs Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Content Packs</CardTitle>
              <CardDescription>Ready-to-use content</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {previewPacks.map((pack) => (
                <div key={pack.id} className="relative">
                  {pack.locked ? (
                    <BlurredContent locked message="Unlock with Starter plan">
                      <div className="p-4 rounded-lg border border-border">
                        <h4 className="font-medium mb-2">{pack.topic}</h4>
                        <p className="text-sm text-muted-foreground">{pack.preview}</p>
                      </div>
                    </BlurredContent>
                  ) : (
                    <div className="p-4 rounded-lg border border-border hover:bg-secondary/30 transition-colors">
                      <h4 className="font-medium mb-2">{pack.topic}</h4>
                      <p className="text-sm text-muted-foreground">{pack.preview}</p>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Plan Selection */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <CardTitle>Choose your plan</CardTitle>
            <CardDescription>Start free or unlock all features</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div
                className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedPlan === 'free' ? 'border-foreground' : 'border-border hover:border-foreground/50'
                }`}
                onClick={() => setSelectedPlan('free')}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">Free</h3>
                  <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                    selectedPlan === 'free' ? 'border-foreground bg-foreground' : 'border-border'
                  }`}>
                    {selectedPlan === 'free' && <Check className="h-3 w-3 text-background" />}
                  </div>
                </div>
                <div className="text-3xl font-bold mb-4">0 RUB</div>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" />5 posts/month</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" />10 visuals</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" />1 brand</li>
                  <li className="flex items-center gap-2 text-muted-foreground"><Lock className="h-4 w-4" />No campaigns</li>
                </ul>
              </div>

              <div
                className={`p-6 rounded-xl border-2 cursor-pointer transition-all relative ${
                  selectedPlan === 'starter' ? 'border-foreground' : 'border-border hover:border-foreground/50'
                }`}
                onClick={() => setSelectedPlan('starter')}
              >
                <Badge className="absolute -top-2 left-4">Recommended</Badge>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">Starter</h3>
                  <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                    selectedPlan === 'starter' ? 'border-foreground bg-foreground' : 'border-border'
                  }`}>
                    {selectedPlan === 'starter' && <Check className="h-3 w-3 text-background" />}
                  </div>
                </div>
                <div className="text-3xl font-bold mb-4">1,990 RUB<span className="text-base font-normal text-muted-foreground">/mo</span></div>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" />30 posts/month</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" />50 visuals</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" />3 brands</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" />3 campaigns</li>
                </ul>
              </div>
            </div>

            <Button className="w-full mt-6" size="lg" onClick={handleStart}>
              {selectedPlan === 'free' ? 'Start Free' : 'Start with Starter'}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
