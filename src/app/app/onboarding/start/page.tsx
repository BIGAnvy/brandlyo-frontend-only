'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building2, Sparkles, Globe, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { businessCategories } from '@/lib/mock-data';

export default function OnboardingStartPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    brandName: '',
    category: '',
    websiteUrl: '',
  });

  const handleContinue = () => {
    if (!formData.brandName) return;
    const params = new URLSearchParams({
      name: formData.brandName,
      category: formData.category,
      url: formData.websiteUrl,
    });
    router.push(`/app/onboarding/materials?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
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
                step === 1 ? 'w-8 bg-foreground' : 'w-2 bg-border'
              }`}
            />
          ))}
        </div>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center">
              <Building2 className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl">Let&apos;s set up your brand</CardTitle>
            <CardDescription>
              Tell us about your business to get started
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Brand / Business Name</label>
              <Input
                value={formData.brandName}
                onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                placeholder="e.g., AutoMaster Pro"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Business Category</label>
              <Select
                value={formData.category}
                onValueChange={(v) => setFormData({ ...formData, category: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  {businessCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Website URL (optional)
              </label>
              <Input
                value={formData.websiteUrl}
                onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                placeholder="https://your-website.com"
              />
              <p className="text-xs text-muted-foreground">
                We&apos;ll analyze your website to build your Brand Memory
              </p>
            </div>

            <Button
              className="w-full mt-4"
              onClick={handleContinue}
              disabled={!formData.brandName}
            >
              Continue
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
