import { useEffect, useState } from 'react';
import { useJobs } from './hooks/useJobs';
import { useJobCategories } from './hooks/useJobCategories';
import { useJobBoardStore } from './store/useJobBoardStore';
import { JobFilters } from './components/JobFilters';
import { JobCard } from './components/JobCard';
import { AsyncStateView } from './components/AsyncStateView';
import { Pagination } from './components/Pagination';
import { ToastContainer, type ToastItemData } from './components/ToastContainer';
import type { Job, JobSortBy } from './types/job';

function parseUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? 'all';
  const rawSort = params.get('sort');
  const sortBy: JobSortBy =
    rawSort === 'title-asc' || rawSort === 'company-asc' ? rawSort : 'newest';
  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  return { search, category, sortBy, page };
}

export function App() {
  const initialParams = parseUrlParams();
  const [search, setSearch] = useState(initialParams.search);
  const [debouncedSearch, setDebouncedSearch] = useState(initialParams.search);
  const [category, setCategory] = useState(initialParams.category);
  const [sortBy, setSortBy] = useState<JobSortBy>(initialParams.sortBy);
  const [page, setPage] = useState(initialParams.page);
  const [toasts, setToasts] = useState<ToastItemData[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) {
      params.set('search', debouncedSearch.trim());
    }
    if (category && category !== 'all') {
      params.set('category', category);
    }
    if (sortBy !== 'newest') {
      params.set('sort', sortBy);
    }
    if (page > 1) {
      params.set('page', String(page));
    }

    const query = params.toString();
    const nextUrl = query
      ? `${window.location.pathname}?${query}`
      : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [debouncedSearch, category, sortBy, page]);

  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applications = useJobBoardStore((state) => state.applications);
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob);

  const { data, isLoading, isFetching, error, refetch } = useJobs({
    search: debouncedSearch,
    category,
    sortBy,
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

  const handleToggleSave = (job: Job) => {
    const exists = savedJobIds.includes(job.id);
    toggleSavedJob(job);
    pushToast(
      exists ? 'Видалено зі збережених' : 'Вакансію збережено',
      'info'
    );
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategory('all');
    setSortBy('newest');
    setPage(1);
  };

  const jobs = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Job Board</h1>
            <p className="text-xs text-gray-500">
              Вакансій знайдено: {data?.total ?? 0}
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
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Актуальні вакансії
          </h2>

          <JobFilters
            search={search}
            category={category}
            sortBy={sortBy}
            categories={categoriesQuery.data ?? []}
            isFetching={isFetching}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            onCategoryChange={(val) => {
              setCategory(val);
              setPage(1);
            }}
            onSortChange={(val) => {
              setSortBy(val);
              setPage(1);
            }}
            onReset={handleResetFilters}
            onRefresh={() => {
              void refetch();
              pushToast('Список вакансій оновлено', 'info');
            }}
          />

          <AsyncStateView
            isLoading={isLoading}
            error={error ? error.message : null}
            isEmpty={!isLoading && !error && jobs.length === 0}
            loadingText="Завантаження вакансій..."
            emptyText="За обраними параметрами вакансій не знайдено."
            onRetry={() => {
              void refetch();
            }}
          >
            <div className="space-y-3">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isSaved={savedJobIds.includes(job.id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>

            <Pagination
              currentPage={data?.page ?? page}
              totalPages={totalPages}
              isLoading={isLoading || isFetching}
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