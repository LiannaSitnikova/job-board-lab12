import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { useJobBoardStore } from '../store/useJobBoardStore';
import { JobCard } from '../components/JobCard';
import { AsyncStateView } from '../components/AsyncStateView';
import { ConfirmModal } from '../components/ConfirmModal';
import type { Job } from '../types/job';

interface SavedJobsPageProps {
  onNotify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export const SavedJobsPage = ({ onNotify }: SavedJobsPageProps) => {
  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob);
  const [jobToRemove, setJobToRemove] = useState<Job | null>(null);

  const { data, isLoading, error, refetch } = useJobs({
    page: 1,
    pageSize: 200,
  });

  const savedJobs = (data?.items ?? []).filter((job) =>
    savedJobIds.includes(job.id)
  );

  const handleToggleSave = (job: Job) => {
    setJobToRemove(job);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-wrap justify-between items-center gap-4 transition-colors">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-md mb-2">
            Обране
          </span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Збережені вакансії ({savedJobs.length})
          </h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
            Позиції, які ви відклали для детального перегляду або майбутнього відгуку.
          </p>
        </div>

        <Link
          to="/jobs"
          className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Перейти до каталогу
        </Link>
      </div>

      <AsyncStateView
        isLoading={isLoading}
        error={error ? error.message : null}
        isEmpty={!isLoading && !error && savedJobs.length === 0}
        loadingText="Завантаження збережених вакансій..."
        emptyText="Список збережених вакансій порожній. Додайте цікаві позиції з каталогу."
        onRetry={() => {
          void refetch();
        }}
      >
        <div className="space-y-4">
          {savedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved={true}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      </AsyncStateView>

      <ConfirmModal
        isOpen={Boolean(jobToRemove)}
        title="Видалити вакансію зі збереженого?"
        description={
          jobToRemove
            ? `Ви дійсно хочете видалити «${jobToRemove.title}» (${jobToRemove.companyName}) зі збережених вакансій?`
            : ''
        }
        onConfirm={() => {
          if (!jobToRemove) return;
          toggleSavedJob(jobToRemove);
          setJobToRemove(null);
          onNotify('Видалено зі збереженого', 'info');
        }}
        onCancel={() => setJobToRemove(null)}
      />
    </div>
  );
};