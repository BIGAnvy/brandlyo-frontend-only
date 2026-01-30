'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, ArrowRight, Loader2, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

const features = [
  'AI-powered content generation',
  'Weekly content packs',
  'Brand memory that learns',
  'Campaign automation',
];

export default function SignUpPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    router.push('/app/onboarding/start');
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left side - Features */}
      <div className="hidden lg:flex lg:flex-1 bg-foreground text-background p-12 flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-12">
            <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-foreground" />
            </div>
            <span className="text-2xl font-semibold tracking-tight">Brandlyo</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            Your pocket marketer
          </h1>
          <p className="text-lg opacity-80 mb-8">
            AI-powered content operations for small and medium businesses.
            From strategy to weekly content - all automated.
          </p>
          <ul className="space-y-3">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <div className="h-6 w-6 rounded-full bg-background/20 flex items-center justify-center">
                  <Check className="h-4 w-4" />
                </div>
                {feature}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm opacity-60">
          Trusted by 1000+ businesses across Russia
        </p>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div className="h-10 w-10 rounded-xl bg-foreground flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-background" />
            </div>
            <span className="text-2xl font-semibold tracking-tight">Brandlyo</span>
          </div>

          <Card>
            <CardHeader className="text-center">
              <CardTitle>Create your account</CardTitle>
              <CardDescription>Start your free trial today</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    At least 8 characters
                  </p>
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </form>

              <div className="relative my-6">
                <Separator />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                  or
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" onClick={() => router.push('/app/onboarding/start')}>
                  Google
                </Button>
                <Button variant="outline" onClick={() => router.push('/app/onboarding/start')}>
                  Yandex
                </Button>
              </div>

              <p className="text-center text-sm text-muted-foreground mt-6">
                Already have an account?{' '}
                <Link href="/auth/sign-in" className="text-foreground hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground mt-6">
            By creating an account, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
