'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowLeft, Check, Edit2, Sparkles, Users, Target, Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function BrandKitReviewPage() {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [brandKit, setBrandKit] = useState({
    usps: ['Same-day diagnostics', '2-year warranty on all repairs'],
    audiences: [
      { name: 'Car owners 30-50', description: 'Middle-aged car owners seeking reliable service' },
      { name: 'Fleet managers', description: 'B2B clients managing company vehicles' },
    ],
    tone: 'professional',
    constraints: ['No price guarantees without inspection', 'No competitor comparisons'],
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-2xl">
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
            <div
              key={step}
              className={`h-2 rounded-full transition-all ${
                step <= 3 ? 'w-8 bg-foreground' : 'w-2 bg-border'
              }`}
            />
          ))}
        </div>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
              <Check className="h-8 w-8 text-emerald-500" />
            </div>
            <CardTitle className="text-2xl">Your Brand Kit is ready!</CardTitle>
            <CardDescription>
              Review and edit the extracted information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* USPs */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Unique Selling Points</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setIsEditing(isEditing === 'usp' ? null : 'usp')}>
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {brandKit.usps.map((usp, i) => (
                  <Badge key={i} variant="secondary" className="py-1.5 px-3">
                    {usp}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Audiences */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Target Audiences</span>
              </div>
              <div className="grid gap-2">
                {brandKit.audiences.map((aud, i) => (
                  <div key={i} className="p-3 rounded-lg bg-secondary/50">
                    <span className="font-medium text-sm">{aud.name}</span>
                    <p className="text-sm text-muted-foreground">{aud.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tone */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-medium">Tone of Voice</span>
              </div>
              <Badge variant="outline" className="capitalize">{brandKit.tone}</Badge>
            </div>

            {/* Constraints */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-500" />
                <span className="font-medium">Constraints</span>
              </div>
              <ul className="space-y-1">
                {brandKit.constraints.map((c, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-amber-500">!</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Button className="flex-1" onClick={() => router.push('/app/onboarding/plan-preview')}>
                Continue
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
