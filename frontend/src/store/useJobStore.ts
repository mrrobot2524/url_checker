import { create } from 'zustand';
import type { Job, JobSummary } from '@/types';
import * as api from '@/api/client';

const TERMINAL_STATUSES = new Set(['completed', 'cancelled', 'failed']);

interface JobStore {
  jobs: JobSummary[];
  activeJobId: string | null;
  activeJob: Job | null;
  loading: boolean;
  error: string | null;
  pollInterval: ReturnType<typeof setInterval> | null;

  fetchJobs: () => Promise<void>;
  setActiveJob: (id: string) => void;
  clearActiveJob: () => void;
  createJob: (urls: string[]) => Promise<string>;
  cancelJob: (id: string) => Promise<void>;
  pollActiveJob: () => void;
  startPolling: () => void;
  stopPolling: () => void;
}

export const useJobStore = create<JobStore>((set, get) => ({
  jobs: [],
  activeJobId: null,
  activeJob: null,
  loading: false,
  error: null,
  pollInterval: null,

  fetchJobs: async () => {
    set({ loading: true, error: null });
    try {
      const jobs = await api.getJobs();
      set({ jobs, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  setActiveJob: (id: string) => {
    set({ activeJobId: id, error: null });
    get().startPolling();
  },

  clearActiveJob: () => {
    get().stopPolling();
    set({ activeJobId: null, activeJob: null });
  },

  createJob: async (urls: string[]) => {
    set({ loading: true, error: null });
    try {
      const { jobId } = await api.createJob(urls);
      await get().fetchJobs();
      set({ loading: false });
      get().setActiveJob(jobId);
      return jobId;
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
      throw err;
    }
  },

  cancelJob: async (id: string) => {
    try {
      await api.deleteJob(id);
      const { activeJobId } = get();
      if (activeJobId === id) {
        get().clearActiveJob();
      }
      await get().fetchJobs();
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  pollActiveJob: () => {
    const { activeJobId, activeJob } = get();
    if (!activeJobId) return;

    if (activeJob && TERMINAL_STATUSES.has(activeJob.status)) {
      get().stopPolling();
      return;
    }

    api.getJob(activeJobId)
      .then((job) => {
        set({ activeJob: job });
        if (TERMINAL_STATUSES.has(job.status)) {
          get().stopPolling();
        }
      })
      .catch(() => {
        // Silently handle poll errors
      });
  },

  startPolling: () => {
    get().stopPolling();
    // Initial fetch
    get().pollActiveJob();
    const pollInterval = setInterval(() => {
      get().pollActiveJob();
    }, 2000);
    set({ pollInterval });
  },

  stopPolling: () => {
    const { pollInterval } = get();
    if (pollInterval) {
      clearInterval(pollInterval);
      set({ pollInterval: null });
    }
  },
}));