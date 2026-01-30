import type {
  Brand,
  Task,
  Pack,
  Campaign,
  Result,
  Billing,
  User,
  InsightsSummary,
  WeeklyInsight,
} from './types';

// Mock User
export const mockUser: User = {
  id: 'user-1',
  email: 'demo@brandlyo.com',
  name: 'Alex Demo',
  currentBrandId: 'brand-1',
};

// Mock Brands
export const mockBrands: Brand[] = [
  {
    id: 'brand-1',
    name: 'AutoMaster Pro',
    category: 'Auto Repair',
    language: 'ru',
    tone: 'professional',
    constraints: [
      'No guarantees on repair time',
      'No price guarantees without inspection',
      'No competitor bashing',
    ],
    usp: [
      'Same-day diagnostics',
      '2-year warranty on all repairs',
    ],
    audiences: [
      {
        id: 'aud-1',
        name: 'Car owners 30-50',
        description: 'Middle-aged car owners seeking reliable service',
        demographics: 'Male, 30-50, middle income',
        painPoints: ['Finding trustworthy mechanics', 'Hidden costs', 'Long wait times'],
        goals: ['Quick reliable repairs', 'Fair pricing', 'Good communication'],
      },
      {
        id: 'aud-2',
        name: 'Fleet managers',
        description: 'B2B clients managing company vehicles',
        demographics: 'Business professionals',
        painPoints: ['Downtime costs', 'Multiple vehicles', 'Scheduling'],
        goals: ['Priority service', 'Volume discounts', 'Reporting'],
      },
    ],
    offers: [
      {
        id: 'offer-1',
        name: 'Winter Check-up',
        description: 'Complete winter preparation package',
        price: '2990 RUB',
        benefits: ['Battery test', 'Antifreeze check', 'Tire inspection'],
        validUntil: new Date('2026-03-01'),
      },
    ],
    assets: [
      {
        id: 'asset-1',
        type: 'logo',
        name: 'Main Logo',
        url: 'https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=200&h=200&fit=crop',
        uploadedAt: new Date('2026-01-01'),
      },
      {
        id: 'asset-2',
        type: 'image',
        name: 'Workshop Photo',
        url: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=200&h=150&fit=crop',
        uploadedAt: new Date('2026-01-01'),
      },
    ],
    memoryStatus: 'ready',
    websiteUrl: 'https://automaster.example.com',
    description: 'Professional auto repair service with 15 years of experience',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-20'),
  },
  {
    id: 'brand-2',
    name: 'Beauty Studio Lux',
    category: 'Beauty Salon',
    language: 'ru',
    tone: 'friendly',
    constraints: ['No medical claims', 'Results may vary disclaimer'],
    usp: ['Premium products only', 'Certified specialists'],
    audiences: [
      {
        id: 'aud-3',
        name: 'Women 25-45',
        description: 'Style-conscious women seeking premium beauty services',
        painPoints: ['Finding quality salons', 'Inconsistent results'],
        goals: ['Look their best', 'Self-care routine'],
      },
    ],
    offers: [],
    assets: [],
    memoryStatus: 'processing',
    createdAt: new Date('2026-01-15'),
    updatedAt: new Date('2026-01-20'),
  },
];

// Mock Tasks
export const mockTasks: Task[] = [
  {
    id: 'task-1',
    brandId: 'brand-1',
    dateTime: new Date('2026-01-27T10:00:00'),
    type: 'warmup',
    topic: 'Behind the scenes at our workshop',
    status: 'ready',
    packId: 'pack-1',
    createdAt: new Date('2026-01-20'),
  },
  {
    id: 'task-2',
    brandId: 'brand-1',
    dateTime: new Date('2026-01-28T14:00:00'),
    type: 'sales',
    topic: 'Winter check-up promotion',
    status: 'needs_approval',
    packId: 'pack-2',
    createdAt: new Date('2026-01-20'),
  },
  {
    id: 'task-3',
    brandId: 'brand-1',
    dateTime: new Date('2026-01-29T12:00:00'),
    type: 'expert',
    topic: '5 signs your brakes need attention',
    status: 'draft',
    packId: 'pack-3',
    createdAt: new Date('2026-01-20'),
  },
  {
    id: 'task-4',
    brandId: 'brand-1',
    dateTime: new Date('2026-01-30T11:00:00'),
    type: 'social_proof',
    topic: 'Customer testimonial - Fleet manager success story',
    status: 'needs_info',
    createdAt: new Date('2026-01-20'),
  },
  {
    id: 'task-5',
    brandId: 'brand-1',
    dateTime: new Date('2026-01-31T15:00:00'),
    type: 'promo',
    topic: 'Weekend special offer',
    status: 'error',
    createdAt: new Date('2026-01-20'),
  },
  {
    id: 'task-6',
    brandId: 'brand-1',
    dateTime: new Date('2026-02-01T10:00:00'),
    type: 'educational',
    topic: 'How to prepare your car for spring',
    status: 'scheduled',
    packId: 'pack-4',
    createdAt: new Date('2026-01-21'),
  },
  {
    id: 'task-7',
    brandId: 'brand-1',
    dateTime: new Date('2026-01-25T10:00:00'),
    type: 'warmup',
    topic: 'Meet our team',
    status: 'published',
    packId: 'pack-5',
    createdAt: new Date('2026-01-18'),
  },
];

// Mock Packs
export const mockPacks: Pack[] = [
  {
    id: 'pack-1',
    taskId: 'task-1',
    brandId: 'brand-1',
    postMain: 'Ever wondered what happens behind the scenes at a professional auto shop? Today we\'re giving you an exclusive look at how we prepare your vehicle for winter...',
    hooks: [
      'Your car deserves this level of care',
      'This is why 500+ customers trust us',
      'Watch a master technician at work',
    ],
    ctas: [
      'Book your winter check today',
      'Schedule a free consultation',
      'Call now: +7 (XXX) XXX-XX-XX',
    ],
    variants: [
      {
        id: 'var-1',
        type: 'emotional',
        content: 'We treat every car like it\'s our own. When you trust us with your vehicle, you\'re trusting 15 years of passion and expertise...',
      },
      {
        id: 'var-2',
        type: 'benefit_focused',
        content: 'Same-day diagnostics. 2-year warranty. Transparent pricing. That\'s the AutoMaster Pro difference...',
      },
    ],
    visuals: [
      {
        id: 'vis-1',
        url: 'https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=200&h=150&fit=crop',
        status: 'ready',
      },
      {
        id: 'vis-2',
        url: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?w=200&h=150&fit=crop',
        status: 'ready',
      },
    ],
    status: 'ready',
    createdAt: new Date('2026-01-20'),
  },
  {
    id: 'pack-2',
    taskId: 'task-2',
    brandId: 'brand-1',
    postMain: 'Winter is coming! Don\'t let the cold catch you off guard. Our comprehensive winter check-up package includes everything your car needs to stay reliable all season long.',
    hooks: [
      'Don\'t wait until it\'s too late',
      'Winter-proof your car today',
      'Limited spots available this week',
    ],
    ctas: [
      'Book now for 2990 RUB',
      'Get your winter check-up',
      'Protect your car this winter',
    ],
    variants: [
      {
        id: 'var-3',
        type: 'aggressive',
        content: 'WARNING: 70% of winter breakdowns could have been prevented with a simple check-up. Don\'t be part of that statistic.',
      },
    ],
    visuals: [
      {
        id: 'vis-3',
        url: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=200&h=150&fit=crop',
        status: 'ready',
      },
    ],
    status: 'ready',
    createdAt: new Date('2026-01-20'),
  },
  {
    id: 'pack-3',
    taskId: 'task-3',
    brandId: 'brand-1',
    postMain: 'Your brakes are literally a life-saver. Here are 5 warning signs that shouldn\'t be ignored...',
    hooks: [
      'Your safety depends on this',
      'Most drivers miss these signs',
    ],
    ctas: [
      'Free brake inspection this week',
      'Book your check today',
    ],
    variants: [],
    visuals: [
      {
        id: 'vis-4',
        url: '',
        thumbnailUrl: '',
        prompt: 'Professional auto mechanic inspecting car brakes in a clean workshop',
        status: 'generating',
      },
    ],
    status: 'generating',
    generationProgress: 65,
    createdAt: new Date('2026-01-20'),
  },
  {
    id: 'pack-4',
    taskId: 'task-6',
    brandId: 'brand-1',
    postMain: 'Spring is around the corner! Here\'s your complete guide to getting your car ready for the warmer months...',
    hooks: ['Spring prep made easy', 'Your car will thank you'],
    ctas: ['Schedule spring maintenance', 'Book now'],
    variants: [],
    visuals: [
      {
        id: 'vis-5',
        url: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=200&h=150&fit=crop',
        status: 'ready',
      },
    ],
    status: 'approved',
    createdAt: new Date('2026-01-21'),
  },
  {
    id: 'pack-5',
    taskId: 'task-7',
    brandId: 'brand-1',
    postMain: 'Meet the team behind AutoMaster Pro! With over 50 years of combined experience, we\'re here to keep you on the road safely.',
    hooks: ['The faces behind the service', 'Our team, your trust'],
    ctas: ['Come visit us', 'Schedule your appointment'],
    variants: [],
    visuals: [
      {
        id: 'vis-6',
        url: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=200&h=150&fit=crop',
        status: 'ready',
      },
    ],
    status: 'exported',
    createdAt: new Date('2026-01-18'),
  },
];

// Mock Campaigns
export const mockCampaigns: Campaign[] = [
  {
    id: 'campaign-1',
    brandId: 'brand-1',
    name: 'Winter Promotion 2026',
    goal: 'Drive winter service bookings',
    durationDays: 14,
    intensity: 'high',
    status: 'active',
    type: 'promotion',
    startDate: new Date('2026-01-20'),
    endDate: new Date('2026-02-03'),
    tasks: ['task-2', 'task-5'],
    createdAt: new Date('2026-01-15'),
  },
  {
    id: 'campaign-2',
    brandId: 'brand-1',
    name: 'Customer Stories Series',
    goal: 'Build social proof and trust',
    durationDays: 7,
    intensity: 'medium',
    status: 'draft',
    type: 'social_proof',
    tasks: [],
    createdAt: new Date('2026-01-25'),
  },
];

// Mock Results
export const mockResults: Result[] = [
  {
    id: 'result-1',
    packId: 'pack-5',
    reach: 1250,
    clicks: 45,
    leads: 3,
    rating: 4,
    notes: 'Good engagement, team photos always perform well',
    createdAt: new Date('2026-01-26'),
  },
];

// Mock Billing
export const mockBilling: Billing = {
  plan: 'starter',
  limits: {
    posts: 30,
    visuals: 50,
    campaigns: 3,
    variations: 60,
  },
  used: {
    posts: 12,
    visuals: 18,
    campaigns: 1,
    variations: 24,
  },
  topupsHistory: [
    {
      id: 'topup-1',
      type: 'visuals',
      amount: 20,
      price: 990,
      purchasedAt: new Date('2026-01-10'),
    },
  ],
  currentPeriodEnd: new Date('2026-02-20'),
};

// Mock Insights
export const mockInsightsSummary: InsightsSummary = {
  totalPosts: 12,
  totalReach: 8500,
  avgEngagement: 3.2,
  bestPerformingType: 'social_proof',
  topPerformingPacks: [mockPacks[4], mockPacks[0]],
  weeklyGrowth: 12.5,
};

export const mockWeeklyInsights: WeeklyInsight[] = [
  { week: 'Week 1', reach: 1200, clicks: 45, posts: 3 },
  { week: 'Week 2', reach: 1800, clicks: 62, posts: 4 },
  { week: 'Week 3', reach: 2500, clicks: 89, posts: 3 },
  { week: 'Week 4', reach: 3000, clicks: 112, posts: 2 },
];

// Business categories for brand creation
export const businessCategories = [
  'Auto Repair',
  'Beauty Salon',
  'Medical Clinic',
  'Educational Courses',
  'Food Delivery',
  'B2B Services',
  'Real Estate',
  'Fitness & Gym',
  'Restaurant & Cafe',
  'Legal Services',
  'Consulting',
  'E-commerce',
  'Home Services',
  'Pet Services',
  'Photography',
  'Event Planning',
  'Other',
];

// Plan details
export const planDetails = {
  free: {
    name: 'Free',
    price: 0,
    limits: { posts: 5, visuals: 10, campaigns: 0, variations: 10 },
    features: ['1 brand', 'Basic templates', 'Email support'],
  },
  starter: {
    name: 'Starter',
    price: 1990,
    limits: { posts: 30, visuals: 50, campaigns: 3, variations: 60 },
    features: ['3 brands', 'All templates', 'Priority support', 'Campaign packs'],
  },
  pro: {
    name: 'Pro',
    price: 4990,
    limits: { posts: 100, visuals: 200, campaigns: 10, variations: 200 },
    features: ['10 brands', 'Custom templates', 'Dedicated support', 'Advanced analytics'],
  },
  business: {
    name: 'Business',
    price: 9990,
    limits: { posts: 500, visuals: 1000, campaigns: 50, variations: 1000 },
    features: ['Unlimited brands', 'White label', 'API access', 'Account manager'],
  },
};

// Top-up packages
export const topUpPackages = {
  posts: [
    { amount: 10, price: 490 },
    { amount: 30, price: 1290 },
    { amount: 100, price: 3990 },
  ],
  visuals: [
    { amount: 20, price: 990 },
    { amount: 50, price: 2290 },
    { amount: 150, price: 5990 },
  ],
  campaigns: [
    { amount: 1, price: 790 },
    { amount: 3, price: 1990 },
    { amount: 10, price: 5490 },
  ],
  variations: [
    { amount: 20, price: 390 },
    { amount: 50, price: 890 },
    { amount: 150, price: 2490 },
  ],
};
