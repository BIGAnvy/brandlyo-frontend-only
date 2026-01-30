// Core Entity Types for Brandlyo

export type MemoryStatus = 'ready' | 'processing' | 'needs_update' | 'error';
export type TaskStatus = 'draft' | 'ready' | 'needs_approval' | 'needs_info' | 'error' | 'published' | 'scheduled';
export type TaskType = 'warmup' | 'sales' | 'expert' | 'social_proof' | 'promo' | 'educational';
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed';
export type PackStatus = 'generating' | 'ready' | 'approved' | 'exported' | 'error';
export type ToneOfVoice = 'formal' | 'informal' | 'bold' | 'neutral' | 'friendly' | 'professional';

export interface Brand {
  id: string;
  name: string;
  category: string;
  language: string;
  tone: ToneOfVoice;
  constraints: string[];
  usp: string[];
  audiences: AudienceSegment[];
  offers: Offer[];
  assets: Asset[];
  memoryStatus: MemoryStatus;
  websiteUrl?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AudienceSegment {
  id: string;
  name: string;
  description: string;
  demographics?: string;
  painPoints: string[];
  goals: string[];
}

export interface Offer {
  id: string;
  name: string;
  description: string;
  price?: string;
  benefits: string[];
  validUntil?: Date;
}

export interface Asset {
  id: string;
  type: 'image' | 'logo' | 'video' | 'document';
  name: string;
  url: string;
  thumbnailUrl?: string;
  uploadedAt: Date;
}

export interface Task {
  id: string;
  brandId: string;
  dateTime: Date;
  type: TaskType;
  topic: string;
  status: TaskStatus;
  campaignId?: string;
  packId?: string;
  createdAt: Date;
}

export interface Pack {
  id: string;
  taskId: string;
  brandId: string;
  postMain: string;
  hooks: string[];
  ctas: string[];
  variants: PackVariant[];
  visuals: Visual[];
  status: PackStatus;
  createdAt: Date;
  generationProgress?: number;
}

export interface PackVariant {
  id: string;
  type: 'aggressive' | 'soft' | 'emotional' | 'benefit_focused';
  content: string;
}

export interface Visual {
  id: string;
  url: string;
  thumbnailUrl: string;
  prompt?: string;
  status: 'generating' | 'ready' | 'error';
}

export interface Campaign {
  id: string;
  brandId: string;
  name: string;
  goal: string;
  durationDays: number;
  intensity: 'low' | 'medium' | 'high';
  status: CampaignStatus;
  type: 'product_launch' | 'promotion' | 'social_proof' | 'custom';
  startDate?: Date;
  endDate?: Date;
  tasks: string[]; // Task IDs
  createdAt: Date;
}

export interface Result {
  id: string;
  packId: string;
  reach?: number;
  clicks?: number;
  leads?: number;
  rating: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  createdAt: Date;
}

export interface Billing {
  plan: 'free' | 'starter' | 'pro' | 'business';
  limits: UsageLimits;
  used: UsageLimits;
  topupsHistory: TopUp[];
  currentPeriodEnd: Date;
}

export interface UsageLimits {
  posts: number;
  visuals: number;
  campaigns: number;
  variations: number;
}

export interface TopUp {
  id: string;
  type: 'posts' | 'visuals' | 'campaigns' | 'variations';
  amount: number;
  price: number;
  purchasedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  currentBrandId?: string;
}

// Quick edit chip types
export type QuickEditType = 'simpler' | 'aggressive' | 'emotion' | 'remove_price' | 'more_benefits' | 'shorter' | 'longer';

// Onboarding state
export interface OnboardingState {
  step: 'start' | 'materials' | 'brand-kit-review' | 'plan-preview';
  websiteUrl?: string;
  uploadedFiles: Asset[];
  extractedBrandKit?: Partial<Brand>;
  previewTasks?: Task[];
  previewPacks?: Pack[];
}

// Insights types
export interface InsightsSummary {
  totalPosts: number;
  totalReach: number;
  avgEngagement: number;
  bestPerformingType: TaskType;
  topPerformingPacks: Pack[];
  weeklyGrowth: number;
}

export interface WeeklyInsight {
  week: string;
  reach: number;
  clicks: number;
  posts: number;
}
