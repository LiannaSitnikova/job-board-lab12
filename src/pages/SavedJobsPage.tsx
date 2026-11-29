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
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md mb-2">
            Обране
          </span>
          <h1 className="text-2xl font-bold text-gray-900">
            Збережені вакансії ({savedJobs.length})
          </h1>
          <p className="text-sm text-gray-600 mt-1">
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
        <div className="space-y-3">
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