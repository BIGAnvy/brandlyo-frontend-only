'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Star, Save, Image } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LoadingPage } from '@/components/ui/loading-state';
import { packsApi, resultsApi } from '@/lib/mock-api';
import type { Pack, Result } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function PackResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [pack, setPack] = useState<Pack | null>(null);
  const [existingResult, setExistingResult] = useState<Result | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    reach: '',
    clicks: '',
    leads: '',
    rating: 3,
    notes: '',
  });

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const [packData, resultData] = await Promise.all([
          packsApi.getById(id),
          resultsApi.getByPackId(id),
        ]);
        setPack(packData || null);
        if (resultData) {
          setExistingResult(resultData);
          setFormData({
            reach: resultData.reach?.toString() || '',
            clicks: resultData.clicks?.toString() || '',
            leads: resultData.leads?.toString() || '',
            rating: resultData.rating,
            notes: resultData.notes || '',
          });
        }
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const data = {
        packId: id,
        reach: formData.reach ? Number(formData.reach) : undefined,
        clicks: formData.clicks ? Number(formData.clicks) : undefined,
        leads: formData.leads ? Number(formData.leads) : undefined,
        rating: formData.rating as 1 | 2 | 3 | 4 | 5,
        notes: formData.notes || undefined,
      };

      if (existingResult) {
        await resultsApi.update(existingResult.id, data);
      } else {
        await resultsApi.create(data);
      }
      toast.success('Results saved!');
      router.push('/app/insights');
    } catch {
      toast.error('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <LoadingPage message="Loading..." />;
  if (!pack) return <div>Pack not found</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Add Results</h1>
          <p className="text-muted-foreground">Track performance for this content</p>
        </div>
      </div>

      {/* Pack Preview */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="h-20 w-20 rounded-lg bg-secondary flex-shrink-0 overflow-hidden">
              {pack.visuals[0]?.url ? (
                <img src={pack.visuals[0].url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Image className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium line-clamp-2">{pack.postMain}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Created {new Date(pack.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Form */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
          <CardDescription>Enter the results from this post</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Reach / Views</Label>
              <Input
                type="number"
                placeholder="e.g., 1500"
                value={formData.reach}
                onChange={(e) => setFormData({ ...formData, reach: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Clicks (optional)</Label>
              <Input
                type="number"
                placeholder="e.g., 45"
                value={formData.clicks}
                onChange={(e) => setFormData({ ...formData, clicks: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Leads (optional)</Label>
              <Input
                type="number"
                placeholder="e.g., 3"
                value={formData.leads}
                onChange={(e) => setFormData({ ...formData, leads: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>How well did it perform?</Label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  className="p-2 hover:scale-110 transition-transform"
                >
                  <Star
                    className={cn(
                      'h-8 w-8 transition-colors',
                      star <= formData.rating
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-muted-foreground hover:text-amber-400'
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea
              placeholder="What worked? What could be improved?"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Results'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
