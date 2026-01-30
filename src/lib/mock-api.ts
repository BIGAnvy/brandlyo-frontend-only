import type {
  Brand,
  Task,
  Pack,
  Campaign,
  Result,
  Billing,
  User,
  TaskStatus,
  PackStatus,
  MemoryStatus,
  QuickEditType,
} from './types';
import {
  mockBrands,
  mockTasks,
  mockPacks,
  mockCampaigns,
  mockResults,
  mockBilling,
  mockUser,
  mockInsightsSummary,
  mockWeeklyInsights,
} from './mock-data';

// Simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulate random delay between min and max ms
const randomDelay = (min: number, max: number) =>
  delay(Math.random() * (max - min) + min);

// Simulate occasional errors (10% chance)
const maybeError = (errorRate = 0.1) => {
  if (Math.random() < errorRate) {
    throw new Error('Network error. Please try again.');
  }
};

// In-memory state (simulating database)
let brands = [...mockBrands];
let tasks = [...mockTasks];
let packs = [...mockPacks];
let campaigns = [...mockCampaigns];
let results = [...mockResults];
let billing = { ...mockBilling };
let user = { ...mockUser };

// ============ User API ============
export const userApi = {
  async getCurrentUser(): Promise<User> {
    await randomDelay(100, 300);
    return user;
  },

  async updateUser(updates: Partial<User>): Promise<User> {
    await randomDelay(200, 500);
    user = { ...user, ...updates };
    return user;
  },
};

// ============ Brands API ============
export const brandsApi = {
  async getAll(): Promise<Brand[]> {
    await randomDelay(200, 400);
    return brands;
  },

  async getById(id: string): Promise<Brand | undefined> {
    await randomDelay(100, 300);
    return brands.find((b) => b.id === id);
  },

  async create(data: Partial<Brand>): Promise<Brand> {
    await randomDelay(500, 1000);
    const newBrand: Brand = {
      id: `brand-${Date.now()}`,
      name: data.name || 'New Brand',
      category: data.category || 'Other',
      language: data.language || 'ru',
      tone: data.tone || 'neutral',
      constraints: data.constraints || [],
      usp: data.usp || [],
      audiences: data.audiences || [],
      offers: data.offers || [],
      assets: data.assets || [],
      memoryStatus: 'processing',
      websiteUrl: data.websiteUrl,
      description: data.description,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    brands.push(newBrand);
    return newBrand;
  },

  async update(id: string, updates: Partial<Brand>): Promise<Brand> {
    await randomDelay(300, 600);
    const index = brands.findIndex((b) => b.id === id);
    if (index === -1) throw new Error('Brand not found');
    brands[index] = { ...brands[index], ...updates, updatedAt: new Date() };
    return brands[index];
  },

  async delete(id: string): Promise<void> {
    await randomDelay(300, 500);
    brands = brands.filter((b) => b.id !== id);
  },

  async updateMemoryStatus(id: string, status: MemoryStatus): Promise<Brand> {
    await randomDelay(200, 400);
    return this.update(id, { memoryStatus: status });
  },

  async regenerateSection(
    id: string,
    section: 'usp' | 'audiences' | 'tone' | 'constraints'
  ): Promise<Brand> {
    await randomDelay(1500, 3000);
    // Simulate regeneration with slightly different data
    const brand = brands.find((b) => b.id === id);
    if (!brand) throw new Error('Brand not found');

    const updates: Partial<Brand> = {};
    if (section === 'usp') {
      updates.usp = ['New USP 1 - ' + Date.now(), 'New USP 2'];
    }
    return this.update(id, updates);
  },

  // Simulate brand memory building process
  async buildBrandMemory(
    id: string,
    onProgress: (progress: number, message: string) => void
  ): Promise<Brand> {
    const steps = [
      { progress: 10, message: 'Analyzing website...' },
      { progress: 25, message: 'Extracting brand information...' },
      { progress: 40, message: 'Identifying target audiences...' },
      { progress: 55, message: 'Analyzing tone of voice...' },
      { progress: 70, message: 'Generating USP suggestions...' },
      { progress: 85, message: 'Building content recommendations...' },
      { progress: 100, message: 'Brand memory ready!' },
    ];

    for (const step of steps) {
      await randomDelay(800, 1500);
      onProgress(step.progress, step.message);
    }

    return this.update(id, { memoryStatus: 'ready' });
  },
};

// ============ Tasks API ============
export const tasksApi = {
  async getAll(brandId?: string): Promise<Task[]> {
    await randomDelay(200, 400);
    if (brandId) {
      return tasks.filter((t) => t.brandId === brandId);
    }
    return tasks;
  },

  async getById(id: string): Promise<Task | undefined> {
    await randomDelay(100, 200);
    return tasks.find((t) => t.id === id);
  },

  async getByStatus(status: TaskStatus, brandId?: string): Promise<Task[]> {
    await randomDelay(150, 300);
    return tasks.filter(
      (t) => t.status === status && (!brandId || t.brandId === brandId)
    );
  },

  async getWeeklyTasks(brandId: string, weekStart: Date): Promise<Task[]> {
    await randomDelay(200, 400);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    return tasks.filter(
      (t) =>
        t.brandId === brandId &&
        t.dateTime >= weekStart &&
        t.dateTime < weekEnd
    );
  },

  async updateStatus(id: string, status: TaskStatus): Promise<Task> {
    await randomDelay(200, 400);
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) throw new Error('Task not found');
    tasks[index] = { ...tasks[index], status };
    return tasks[index];
  },

  async batchUpdateStatus(ids: string[], status: TaskStatus): Promise<Task[]> {
    await randomDelay(400, 800);
    const updated: Task[] = [];
    for (const id of ids) {
      const index = tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks[index] = { ...tasks[index], status };
        updated.push(tasks[index]);
      }
    }
    return updated;
  },

  // Generate weekly tasks
  async generateWeeklyTasks(
    brandId: string,
    onProgress: (progress: number, message: string) => void
  ): Promise<Task[]> {
    const steps = [
      { progress: 15, message: 'Analyzing brand memory...' },
      { progress: 30, message: 'Planning content mix...' },
      { progress: 50, message: 'Generating task topics...' },
      { progress: 70, message: 'Creating content packs...' },
      { progress: 90, message: 'Finalizing schedule...' },
      { progress: 100, message: 'Weekly tasks ready!' },
    ];

    for (const step of steps) {
      await randomDelay(600, 1200);
      onProgress(step.progress, step.message);
    }

    // Create new tasks for the next week
    const newTasks: Task[] = [
      {
        id: `task-${Date.now()}-1`,
        brandId,
        dateTime: new Date(Date.now() + 86400000 * 1), // Tomorrow
        type: 'warmup',
        topic: 'Weekly behind-the-scenes update',
        status: 'ready',
        createdAt: new Date(),
      },
      {
        id: `task-${Date.now()}-2`,
        brandId,
        dateTime: new Date(Date.now() + 86400000 * 3),
        type: 'sales',
        topic: 'Special offer announcement',
        status: 'ready',
        createdAt: new Date(),
      },
      {
        id: `task-${Date.now()}-3`,
        brandId,
        dateTime: new Date(Date.now() + 86400000 * 5),
        type: 'expert',
        topic: 'Expert tips and advice',
        status: 'ready',
        createdAt: new Date(),
      },
    ];

    tasks.push(...newTasks);
    return newTasks;
  },
};

// ============ Packs API ============
export const packsApi = {
  async getAll(brandId?: string): Promise<Pack[]> {
    await randomDelay(200, 400);
    if (brandId) {
      return packs.filter((p) => p.brandId === brandId);
    }
    return packs;
  },

  async getById(id: string): Promise<Pack | undefined> {
    await randomDelay(100, 200);
    return packs.find((p) => p.id === id);
  },

  async getByTaskId(taskId: string): Promise<Pack | undefined> {
    await randomDelay(100, 200);
    return packs.find((p) => p.taskId === taskId);
  },

  async update(id: string, updates: Partial<Pack>): Promise<Pack> {
    await randomDelay(300, 500);
    const index = packs.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Pack not found');
    packs[index] = { ...packs[index], ...updates };
    return packs[index];
  },

  async updateStatus(id: string, status: PackStatus): Promise<Pack> {
    return this.update(id, { status });
  },

  async approve(id: string): Promise<Pack> {
    await randomDelay(200, 400);
    return this.update(id, { status: 'approved' });
  },

  async batchApprove(ids: string[]): Promise<Pack[]> {
    await randomDelay(400, 800);
    const updated: Pack[] = [];
    for (const id of ids) {
      const pack = await this.update(id, { status: 'approved' });
      updated.push(pack);
    }
    return updated;
  },

  async export(id: string): Promise<{ downloadUrl: string }> {
    await randomDelay(500, 1000);
    await this.update(id, { status: 'exported' });
    return { downloadUrl: `https://export.brandlyo.com/pack-${id}.zip` };
  },

  async regenerate(
    id: string,
    onProgress: (progress: number) => void
  ): Promise<Pack> {
    for (let i = 0; i <= 100; i += 20) {
      await randomDelay(400, 800);
      onProgress(i);
    }
    const pack = packs.find((p) => p.id === id);
    if (!pack) throw new Error('Pack not found');
    return this.update(id, {
      postMain: pack.postMain + ' (Regenerated)',
      status: 'ready',
    });
  },

  async applyQuickEdit(id: string, editType: QuickEditType): Promise<Pack> {
    await randomDelay(800, 1500);
    const pack = packs.find((p) => p.id === id);
    if (!pack) throw new Error('Pack not found');

    let newContent = pack.postMain;
    switch (editType) {
      case 'simpler':
        newContent = pack.postMain.split('.').slice(0, 2).join('.') + '.';
        break;
      case 'aggressive':
        newContent = 'ACT NOW! ' + pack.postMain;
        break;
      case 'emotion':
        newContent = pack.postMain + ' Your satisfaction is our passion.';
        break;
      case 'shorter':
        newContent = pack.postMain.substring(0, 100) + '...';
        break;
      default:
        newContent = pack.postMain + ' [' + editType + ']';
    }

    return this.update(id, { postMain: newContent });
  },
};

// ============ Campaigns API ============
export const campaignsApi = {
  async getAll(brandId?: string): Promise<Campaign[]> {
    await randomDelay(200, 400);
    if (brandId) {
      return campaigns.filter((c) => c.brandId === brandId);
    }
    return campaigns;
  },

  async getById(id: string): Promise<Campaign | undefined> {
    await randomDelay(100, 200);
    return campaigns.find((c) => c.id === id);
  },

  async create(data: Partial<Campaign>): Promise<Campaign> {
    await randomDelay(500, 1000);
    const newCampaign: Campaign = {
      id: `campaign-${Date.now()}`,
      brandId: data.brandId || '',
      name: data.name || 'New Campaign',
      goal: data.goal || '',
      durationDays: data.durationDays || 7,
      intensity: data.intensity || 'medium',
      status: 'draft',
      type: data.type || 'custom',
      tasks: [],
      createdAt: new Date(),
    };
    campaigns.push(newCampaign);
    return newCampaign;
  },

  async update(id: string, updates: Partial<Campaign>): Promise<Campaign> {
    await randomDelay(300, 500);
    const index = campaigns.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Campaign not found');
    campaigns[index] = { ...campaigns[index], ...updates };
    return campaigns[index];
  },

  async launch(id: string): Promise<Campaign> {
    await randomDelay(500, 1000);
    return this.update(id, {
      status: 'active',
      startDate: new Date(),
      endDate: new Date(
        Date.now() +
          (campaigns.find((c) => c.id === id)?.durationDays || 7) * 86400000
      ),
    });
  },

  async pause(id: string): Promise<Campaign> {
    return this.update(id, { status: 'paused' });
  },

  async complete(id: string): Promise<Campaign> {
    return this.update(id, { status: 'completed' });
  },

  // Generate campaign tasks
  async generateCampaignTasks(
    campaignId: string,
    onProgress: (progress: number, message: string) => void
  ): Promise<Task[]> {
    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign) throw new Error('Campaign not found');

    const steps = [
      { progress: 20, message: 'Planning campaign content...' },
      { progress: 40, message: 'Generating task sequence...' },
      { progress: 60, message: 'Creating content packs...' },
      { progress: 80, message: 'Scheduling posts...' },
      { progress: 100, message: 'Campaign ready!' },
    ];

    for (const step of steps) {
      await randomDelay(800, 1500);
      onProgress(step.progress, step.message);
    }

    // Create campaign tasks
    const numTasks = Math.ceil(campaign.durationDays / 2);
    const newTasks: Task[] = [];

    for (let i = 0; i < numTasks; i++) {
      const task: Task = {
        id: `task-campaign-${Date.now()}-${i}`,
        brandId: campaign.brandId,
        dateTime: new Date(Date.now() + 86400000 * i * 2),
        type: i % 2 === 0 ? 'promo' : 'sales',
        topic: `${campaign.name} - Post ${i + 1}`,
        status: 'ready',
        campaignId,
        createdAt: new Date(),
      };
      newTasks.push(task);
    }

    tasks.push(...newTasks);
    await this.update(campaignId, { tasks: newTasks.map((t) => t.id) });
    return newTasks;
  },
};

// ============ Results API ============
export const resultsApi = {
  async getAll(packId?: string): Promise<Result[]> {
    await randomDelay(200, 400);
    if (packId) {
      return results.filter((r) => r.packId === packId);
    }
    return results;
  },

  async getByPackId(packId: string): Promise<Result | undefined> {
    await randomDelay(100, 200);
    return results.find((r) => r.packId === packId);
  },

  async create(data: Partial<Result>): Promise<Result> {
    await randomDelay(300, 500);
    const newResult: Result = {
      id: `result-${Date.now()}`,
      packId: data.packId || '',
      reach: data.reach,
      clicks: data.clicks,
      leads: data.leads,
      rating: data.rating || 3,
      notes: data.notes,
      createdAt: new Date(),
    };
    results.push(newResult);
    return newResult;
  },

  async update(id: string, updates: Partial<Result>): Promise<Result> {
    await randomDelay(200, 400);
    const index = results.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Result not found');
    results[index] = { ...results[index], ...updates };
    return results[index];
  },
};

// ============ Billing API ============
export const billingApi = {
  async get(): Promise<Billing> {
    await randomDelay(200, 400);
    return billing;
  },

  async upgradePlan(
    plan: 'free' | 'starter' | 'pro' | 'business'
  ): Promise<Billing> {
    await randomDelay(1000, 2000);
    // Simulate plan upgrade
    const planLimits = {
      free: { posts: 5, visuals: 10, campaigns: 0, variations: 10 },
      starter: { posts: 30, visuals: 50, campaigns: 3, variations: 60 },
      pro: { posts: 100, visuals: 200, campaigns: 10, variations: 200 },
      business: { posts: 500, visuals: 1000, campaigns: 50, variations: 1000 },
    };
    billing = {
      ...billing,
      plan,
      limits: planLimits[plan],
      currentPeriodEnd: new Date(Date.now() + 30 * 86400000),
    };
    return billing;
  },

  async purchaseTopUp(
    type: 'posts' | 'visuals' | 'campaigns' | 'variations',
    amount: number,
    price: number
  ): Promise<Billing> {
    await randomDelay(1000, 2000);
    billing = {
      ...billing,
      limits: {
        ...billing.limits,
        [type]: billing.limits[type] + amount,
      },
      topupsHistory: [
        ...billing.topupsHistory,
        {
          id: `topup-${Date.now()}`,
          type,
          amount,
          price,
          purchasedAt: new Date(),
        },
      ],
    };
    return billing;
  },

  async checkLimit(
    type: 'posts' | 'visuals' | 'campaigns' | 'variations'
  ): Promise<{ available: number; used: number; limit: number }> {
    await randomDelay(50, 100);
    return {
      available: billing.limits[type] - billing.used[type],
      used: billing.used[type],
      limit: billing.limits[type],
    };
  },

  async useResource(
    type: 'posts' | 'visuals' | 'campaigns' | 'variations',
    amount = 1
  ): Promise<Billing> {
    await randomDelay(100, 200);
    if (billing.used[type] + amount > billing.limits[type]) {
      throw new Error(`${type} limit reached`);
    }
    billing = {
      ...billing,
      used: {
        ...billing.used,
        [type]: billing.used[type] + amount,
      },
    };
    return billing;
  },
};

// ============ Insights API ============
export const insightsApi = {
  async getSummary(brandId: string): Promise<typeof mockInsightsSummary> {
    await randomDelay(300, 600);
    return mockInsightsSummary;
  },

  async getWeeklyData(brandId: string): Promise<typeof mockWeeklyInsights> {
    await randomDelay(200, 400);
    return mockWeeklyInsights;
  },

  async getTopPerforming(
    brandId: string,
    limit = 5
  ): Promise<Pack[]> {
    await randomDelay(200, 400);
    return packs.filter((p) => p.brandId === brandId).slice(0, limit);
  },
};

// ============ Onboarding API ============
export const onboardingApi = {
  async parseWebsite(
    url: string,
    onProgress: (progress: number, message: string) => void
  ): Promise<Partial<Brand>> {
    const steps = [
      { progress: 10, message: 'Connecting to website...' },
      { progress: 25, message: 'Scanning pages...' },
      { progress: 40, message: 'Extracting content...' },
      { progress: 55, message: 'Analyzing brand voice...' },
      { progress: 70, message: 'Identifying offers...' },
      { progress: 85, message: 'Building brand profile...' },
      { progress: 100, message: 'Analysis complete!' },
    ];

    for (const step of steps) {
      await randomDelay(500, 1000);
      onProgress(step.progress, step.message);
    }

    // Return mock extracted data
    return {
      name: 'Extracted Brand Name',
      category: 'Auto Repair',
      tone: 'professional',
      usp: ['Fast service', 'Quality work'],
      audiences: [
        {
          id: 'aud-new',
          name: 'Primary audience',
          description: 'Main customer segment',
          painPoints: ['Common problem 1'],
          goals: ['Goal 1'],
        },
      ],
      websiteUrl: url,
    };
  },

  async generatePreviewPlan(
    brandId: string,
    onProgress: (progress: number) => void
  ): Promise<{ tasks: Task[]; packs: Pack[] }> {
    for (let i = 0; i <= 100; i += 25) {
      await randomDelay(400, 800);
      onProgress(i);
    }

    // Return preview tasks and packs (some blurred/locked)
    return {
      tasks: mockTasks.slice(0, 5),
      packs: mockPacks.slice(0, 3),
    };
  },
};
