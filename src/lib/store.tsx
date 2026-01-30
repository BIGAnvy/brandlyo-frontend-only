'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type {
  Brand,
  Task,
  Pack,
  Campaign,
  Billing,
  User,
} from './types';
import {
  brandsApi,
  tasksApi,
  packsApi,
  campaignsApi,
  billingApi,
  userApi,
} from './mock-api';

interface AppState {
  user: User | null;
  currentBrand: Brand | null;
  brands: Brand[];
  tasks: Task[];
  packs: Pack[];
  campaigns: Campaign[];
  billing: Billing | null;
  isLoading: boolean;
  error: string | null;
}

interface AppContextType extends AppState {
  // User actions
  loadUser: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;

  // Brand actions
  loadBrands: () => Promise<void>;
  selectBrand: (brandId: string) => Promise<void>;
  createBrand: (data: Partial<Brand>) => Promise<Brand>;
  updateBrand: (id: string, updates: Partial<Brand>) => Promise<void>;
  deleteBrand: (id: string) => Promise<void>;

  // Task actions
  loadTasks: (brandId?: string) => Promise<void>;
  updateTaskStatus: (id: string, status: Task['status']) => Promise<void>;

  // Pack actions
  loadPacks: (brandId?: string) => Promise<void>;
  approvePack: (id: string) => Promise<void>;
  exportPack: (id: string) => Promise<string>;

  // Campaign actions
  loadCampaigns: (brandId?: string) => Promise<void>;
  createCampaign: (data: Partial<Campaign>) => Promise<Campaign>;

  // Billing actions
  loadBilling: () => Promise<void>;
  checkLimit: (type: 'posts' | 'visuals' | 'campaigns' | 'variations') => Promise<{
    available: number;
    used: number;
    limit: number;
  }>;

  // UI state
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    user: null,
    currentBrand: null,
    brands: [],
    tasks: [],
    packs: [],
    campaigns: [],
    billing: null,
    isLoading: false,
    error: null,
  });

  const setLoading = useCallback((isLoading: boolean) => {
    setState((prev) => ({ ...prev, isLoading }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState((prev) => ({ ...prev, error }));
  }, []);

  // User actions
  const loadUser = useCallback(async () => {
    try {
      setLoading(true);
      const user = await userApi.getCurrentUser();
      setState((prev) => ({ ...prev, user }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError]);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    try {
      const user = await userApi.updateUser(updates);
      setState((prev) => ({ ...prev, user }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user');
    }
  }, [setError]);

  // Brand actions
  const loadBrands = useCallback(async () => {
    try {
      setLoading(true);
      const brands = await brandsApi.getAll();
      setState((prev) => ({ ...prev, brands }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load brands');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError]);

  const selectBrand = useCallback(async (brandId: string) => {
    try {
      const brand = await brandsApi.getById(brandId);
      if (brand) {
        setState((prev) => ({ ...prev, currentBrand: brand }));
        await userApi.updateUser({ currentBrandId: brandId });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select brand');
    }
  }, [setError]);

  const createBrand = useCallback(async (data: Partial<Brand>) => {
    try {
      setLoading(true);
      const brand = await brandsApi.create(data);
      setState((prev) => ({
        ...prev,
        brands: [...prev.brands, brand],
        currentBrand: brand,
      }));
      return brand;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create brand');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError]);

  const updateBrand = useCallback(async (id: string, updates: Partial<Brand>) => {
    try {
      const brand = await brandsApi.update(id, updates);
      setState((prev) => ({
        ...prev,
        brands: prev.brands.map((b) => (b.id === id ? brand : b)),
        currentBrand: prev.currentBrand?.id === id ? brand : prev.currentBrand,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update brand');
    }
  }, [setError]);

  const deleteBrand = useCallback(async (id: string) => {
    try {
      await brandsApi.delete(id);
      setState((prev) => ({
        ...prev,
        brands: prev.brands.filter((b) => b.id !== id),
        currentBrand: prev.currentBrand?.id === id ? null : prev.currentBrand,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete brand');
    }
  }, [setError]);

  // Task actions
  const loadTasks = useCallback(async (brandId?: string) => {
    try {
      setLoading(true);
      const tasks = await tasksApi.getAll(brandId);
      setState((prev) => ({ ...prev, tasks }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError]);

  const updateTaskStatus = useCallback(async (id: string, status: Task['status']) => {
    try {
      const task = await tasksApi.updateStatus(id, status);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? task : t)),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task');
    }
  }, [setError]);

  // Pack actions
  const loadPacks = useCallback(async (brandId?: string) => {
    try {
      setLoading(true);
      const packs = await packsApi.getAll(brandId);
      setState((prev) => ({ ...prev, packs }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load packs');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError]);

  const approvePack = useCallback(async (id: string) => {
    try {
      const pack = await packsApi.approve(id);
      setState((prev) => ({
        ...prev,
        packs: prev.packs.map((p) => (p.id === id ? pack : p)),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve pack');
    }
  }, [setError]);

  const exportPack = useCallback(async (id: string) => {
    try {
      const { downloadUrl } = await packsApi.export(id);
      const pack = await packsApi.getById(id);
      if (pack) {
        setState((prev) => ({
          ...prev,
          packs: prev.packs.map((p) => (p.id === id ? pack : p)),
        }));
      }
      return downloadUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export pack');
      throw err;
    }
  }, [setError]);

  // Campaign actions
  const loadCampaigns = useCallback(async (brandId?: string) => {
    try {
      setLoading(true);
      const campaigns = await campaignsApi.getAll(brandId);
      setState((prev) => ({ ...prev, campaigns }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError]);

  const createCampaign = useCallback(async (data: Partial<Campaign>) => {
    try {
      setLoading(true);
      const campaign = await campaignsApi.create(data);
      setState((prev) => ({
        ...prev,
        campaigns: [...prev.campaigns, campaign],
      }));
      return campaign;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create campaign');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError]);

  // Billing actions
  const loadBilling = useCallback(async () => {
    try {
      const billing = await billingApi.get();
      setState((prev) => ({ ...prev, billing }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load billing');
    }
  }, [setError]);

  const checkLimit = useCallback(async (type: 'posts' | 'visuals' | 'campaigns' | 'variations') => {
    return billingApi.checkLimit(type);
  }, []);

  const value: AppContextType = {
    ...state,
    loadUser,
    updateUser,
    loadBrands,
    selectBrand,
    createBrand,
    updateBrand,
    deleteBrand,
    loadTasks,
    updateTaskStatus,
    loadPacks,
    approvePack,
    exportPack,
    loadCampaigns,
    createCampaign,
    loadBilling,
    checkLimit,
    setError,
    setLoading,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
