import { useState } from 'react';
import { useJobs } from './hooks/useJobs';
import { useJobCategories } from './hooks/useJobCategories';
import { useJobBoardStore } from './store/useJobBoardStore';
import { AsyncStateView } from './components/AsyncStateView';
import { Pagination } from './components/Pagination';
import { ToastContainer, type ToastItemData } from './components/ToastContainer';
import { formatJobDate } from './utils/jobHelpers';

export function App() {
  const [page, setPage] = useState(1);
  const [toasts, setToasts] = useState<ToastItemData[]>([]);

  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applications = useJobBoardStore((state) => state.applications);
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob);

  const { data, isLoading, error, refetch } = useJobs({
    page,
    pageSize: 6,
  });
  const categoriesQuery = useJobCategories();

  const pushToast = (text: string, type: ToastItemData['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const jobs = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const categoriesCount = categoriesQuery.data?.length ?? 0;

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Job Board</h1>
            <p className="text-xs text-gray-500">
              Вакансій знайдено: {data?.total ?? 0} • Категорій: {categoriesCount}
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="px-3 py-1 rounded-md bg-blue-50 text-blue-700 font-medium">
              Збережено: {savedJobIds.length}
            </span>
            <span className="px-3 py-1 rounded-md bg-emerald-50 text-emerald-700 font-medium">
              Подач: {Object.keys(applications).length}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto py-8 px-4">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center gap-2 mb-5">
            <h2 className="text-2xl font-bold text-gray-800">Актуальні вакансії</h2>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-3 py-1.5 text-xs font-medium bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 cursor-pointer"
            >
              Оновити
            </button>
          </div>

          <AsyncStateView
            isLoading={isLoading}
            error={error ? error.message : null}
            isEmpty={!isLoading && !error && jobs.length === 0}
            loadingText="Завантаження вакансій з Remotive..."
            emptyText="Вакансій не знайдено."
            onRetry={() => refetch()}
          >
            <div className="space-y-3">
              {jobs.map((job) => {
                const isSaved = savedJobIds.includes(job.id);
                const appRecord = applications[job.id];

                return (
                  <div
                    key={job.id}
                    className="border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 bg-white"
                  >
                    <div className="space-y-1">
                      <h3 className="font-semibold text-base text-gray-900">
                        {job.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {job.companyName} • {job.location}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-gray-500">
                        <span className="bg-gray-100 px-2 py-0.5 rounded">
                          {job.category}
                        </span>
                        <span>{formatJobDate(job.publishedAt)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        toggleSavedJob(job);
                        pushToast(
                          isSaved
                            ? 'Видалено зі збережених'
                            : 'Вакансію збережено',
                          'info'
                        );
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md shrink-0 cursor-pointer ${
                        isSaved
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {isSaved ? 'Збережено' : 'Зберегти'}
                    </button>
                  </div>
                );
              })}
            </div>

            <Pagination
              currentPage={data?.page ?? page}
              totalPages={totalPages}
              isLoading={isLoading}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </AsyncStateView>
        </div>
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;