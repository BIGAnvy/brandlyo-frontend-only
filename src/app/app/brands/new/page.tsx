'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Globe, Upload, Sparkles, CheckCircle2, Building2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProgressLoader } from '@/components/ui/loading-state';
import { useApp } from '@/lib/store';
import { onboardingApi } from '@/lib/mock-api';
import { businessCategories } from '@/lib/mock-data';
import type { Brand, ToneOfVoice } from '@/lib/types';
import { toast } from 'sonner';

type Step = 'basic' | 'materials' | 'processing' | 'review';

export default function NewBrandPage() {
  const router = useRouter();
  const { createBrand } = useApp();
  const [step, setStep] = useState<Step>('basic');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [formData, setFormData] = useState<Partial<Brand>>({
    name: '',
    category: '',
    websiteUrl: '',
    description: '',
    language: 'ru',
    tone: 'professional',
  });
  const [extractedData, setExtractedData] = useState<Partial<Brand> | null>(null);

  const handleBasicNext = () => {
    if (!formData.name || !formData.category) {
      toast.error('Please fill in required fields');
      return;
    }
    setStep('materials');
  };

  const handleMaterialsNext = async () => {
    if (!formData.websiteUrl && !formData.description) {
      toast.error('Please provide a website URL or description');
      return;
    }
    setStep('processing');
    try {
      if (formData.websiteUrl) {
        const extracted = await onboardingApi.parseWebsite(formData.websiteUrl, (p, m) => {
          setProgress(p);
          setProgressMessage(m);
        });
        setExtractedData(extracted);
      }
      setStep('review');
    } catch {
      toast.error('Failed to analyze');
      setStep('materials');
    }
  };

  const handleCreate = async () => {
    try {
      const brand = await createBrand({ ...formData, ...extractedData, name: formData.name, category: formData.category });
      toast.success('Brand created!');
      router.push(`/app/brands/${brand.id}`);
    } catch {
      toast.error('Failed to create brand');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/app/brands')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Create New Brand</h1>
          <p className="text-muted-foreground">Set up your brand space</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {(['basic', 'materials', 'processing', 'review'] as const).map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${step === s ? 'bg-foreground text-background' : i < ['basic', 'materials', 'processing', 'review'].indexOf(step) ? 'bg-emerald-500 text-white' : 'bg-secondary text-muted-foreground'}`}>
              {i < ['basic', 'materials', 'processing', 'review'].indexOf(step) ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            {i < 3 && <div className={`w-12 h-0.5 mx-1 ${i < ['basic', 'materials', 'processing', 'review'].indexOf(step) ? 'bg-emerald-500' : 'bg-border'}`} />}
          </div>
        ))}
      </div>

      {step === 'basic' && (
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Tell us about your brand</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Brand Name *</label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g., AutoMaster Pro" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Business Category *</label>
              <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{businessCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Preferred Tone</label>
              <Select value={formData.tone} onValueChange={(v: ToneOfVoice) => setFormData({ ...formData, tone: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="formal">Formal</SelectItem>
                  <SelectItem value="informal">Informal</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="friendly">Friendly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end pt-4">
              <Button onClick={handleBasicNext}>Next <ArrowRight className="h-4 w-4 ml-2" /></Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'materials' && (
        <Card>
          <CardHeader>
            <CardTitle>Brand Materials</CardTitle>
            <CardDescription>Provide website or description</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2"><Globe className="h-4 w-4" />Website URL</label>
              <Input value={formData.websiteUrl} onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })} placeholder="https://your-website.com" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Or Describe Your Business</label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe your products, services..." rows={5} />
            </div>
            <div className="border border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-foreground/50">
              <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Upload files (optional)</p>
            </div>
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setStep('basic')}><ArrowLeft className="h-4 w-4 mr-2" />Back</Button>
              <Button onClick={handleMaterialsNext}><Sparkles className="h-4 w-4 mr-2" />Analyze</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'processing' && (
        <Card>
          <CardHeader><CardTitle>Building Brand Memory</CardTitle></CardHeader>
          <CardContent className="py-8">
            <ProgressLoader progress={progress} message={progressMessage} />
          </CardContent>
        </Card>
      )}

      {step === 'review' && (
        <Card>
          <CardHeader>
            <CardTitle>Review Brand Memory</CardTitle>
            <CardDescription>What we extracted</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-lg bg-emerald-500/10 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <span className="font-medium">Brand Memory Built</span>
            </div>
            <div className="p-4 rounded-lg border">
              <h4 className="text-sm font-medium mb-2">USPs</h4>
              <div className="flex flex-wrap gap-2">
                {(extractedData?.usp || ['Fast service', 'Quality']).map((u, i) => <span key={i} className="px-2 py-1 bg-secondary rounded text-sm">{u}</span>)}
              </div>
            </div>
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setStep('materials')}><ArrowLeft className="h-4 w-4 mr-2" />Back</Button>
              <Button onClick={handleCreate}><Building2 className="h-4 w-4 mr-2" />Create Brand</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
