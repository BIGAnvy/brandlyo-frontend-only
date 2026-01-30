'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, ArrowLeft, Upload, FileText, Image, Sparkles, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ProgressLoader } from '@/components/ui/loading-state';
import { onboardingApi } from '@/lib/mock-api';

export default function OnboardingMaterialsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');

  const websiteUrl = searchParams.get('url') || '';

  const handleContinue = async () => {
    setIsProcessing(true);
    try {
      if (websiteUrl) {
        await onboardingApi.parseWebsite(websiteUrl, (p, m) => {
          setProgress(p);
          setProgressMessage(m);
        });
      } else {
        // Simulate processing description
        for (let i = 0; i <= 100; i += 20) {
          await new Promise((r) => setTimeout(r, 500));
          setProgress(i);
          setProgressMessage(i < 50 ? 'Analyzing your description...' : 'Building brand profile...');
        }
      }
      router.push('/app/onboarding/brand-kit-review');
    } catch {
      setIsProcessing(false);
    }
  };

  const mockFiles = ['product-photo.jpg', 'logo.png', 'team.jpg'];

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
                step <= 2 ? 'w-8 bg-foreground' : 'w-2 bg-border'
              }`}
            />
          ))}
        </div>

        {isProcessing ? (
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Building Your Brand Memory</CardTitle>
              <CardDescription>This will take just a moment...</CardDescription>
            </CardHeader>
            <CardContent className="py-8">
              <ProgressLoader progress={progress} message={progressMessage} />
              <div className="flex items-center justify-center gap-2 mt-6 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 animate-pulse" />
                <span>AI is analyzing your brand...</span>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center">
                <Upload className="h-8 w-8" />
              </div>
              <CardTitle className="text-2xl">Add your materials</CardTitle>
              <CardDescription>
                Help us understand your brand better
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Description */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Describe your business
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What products/services do you offer? What makes you unique? Who are your customers?"
                  rows={4}
                />
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Upload files (optional)</label>
                <div className="border border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-foreground/50 transition-colors">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Drag & drop or click to upload
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Product photos, logos, price lists, testimonials
                  </p>
                </div>

                {/* Mock uploaded files */}
                {files.length > 0 && (
                  <div className="space-y-2 mt-4">
                    {files.map((file) => (
                      <div key={file} className="flex items-center justify-between p-2 rounded bg-secondary">
                        <div className="flex items-center gap-2">
                          <Image className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{file}</span>
                        </div>
                        <button onClick={() => setFiles(files.filter((f) => f !== file))}>
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add demo files button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFiles(mockFiles)}
                  className="w-full"
                >
                  <Image className="h-4 w-4 mr-2" />
                  Add sample files (demo)
                </Button>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => router.back()}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleContinue}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Build Brand Memory
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
