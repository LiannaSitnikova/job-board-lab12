import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ApplicationStatus, Job, JobApplicationRecord } from '../types/job';

interface SaveApplicationInput {
  jobId: number;
  jobTitle: string;
  companyName: string;
  category: string;
  status: ApplicationStatus;
  note: string;
}

interface JobBoardState {
  savedJobIds: number[];
  applications: Record<number, JobApplicationRecord>;
  theme: 'light' | 'dark';
  toggleSavedJob: (job: Pick<Job, 'id' | 'title' | 'companyName' | 'category'>) => void;
  upsertApplication: (input: SaveApplicationInput) => void;
  updateApplicationStatus: (jobId: number, status: ApplicationStatus) => void;
  removeApplication: (jobId: number) => void;
  toggleTheme: () => void;
}

export const useJobBoardStore = create<JobBoardState>()(
  persist(
    (set) => ({
      savedJobIds: [],
      applications: {},
      theme: 'light',

      toggleSavedJob: (job) =>
        set((state) => {
          const exists = state.savedJobIds.includes(job.id);
          const nextSavedIds = exists
            ? state.savedJobIds.filter((id) => id !== job.id)
            : [...state.savedJobIds, job.id];

          return {
            savedJobIds: nextSavedIds,
          };
        }),

      upsertApplication: (input) =>
        set((state) => ({
          applications: {
            ...state.applications,
            [input.jobId]: {
              jobId: input.jobId,
              jobTitle: input.jobTitle,
              companyName: input.companyName,
              category: input.category,
              status: input.status,
              note: input.note,
              updatedAt: new Date().toLocaleDateString('uk-UA'),
            },
          },
        })),

      updateApplicationStatus: (jobId, status) =>
        set((state) => {
          const existing = state.applications[jobId];
          if (!existing) return state;

          return {
            applications: {
              ...state.applications,
              [jobId]: {
                ...existing,
                status,
                updatedAt: new Date().toLocaleDateString('uk-UA'),
              },
            },
          };
        }),

      removeApplication: (jobId) =>
        set((state) => {
          const nextApplications = { ...state.applications };
          delete nextApplications[jobId];

          return {
            applications: nextApplications,
          };
        }),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),
    }),
    {
      name: 'job-board-storage',
    }
  )
);