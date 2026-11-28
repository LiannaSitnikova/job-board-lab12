import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { useJobCategories } from '../hooks/useJobCategories';
import { useJobBoardStore } from '../store/useJobBoardStore';
import { JobFilters } from '../components/JobFilters';
import { JobCard } from '../components/JobCard';
import { AsyncStateView } from '../components/AsyncStateView';
import { Pagination } from '../components/Pagination';
import type { Job, JobSortBy } from '../types/job';

interface JobsPageProps {
  onNotify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export const JobsPage = ({ onNotify }: JobsPageProps) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') ?? '';
  const initialCategory = searchParams.get('category') ?? 'all';
  const rawSort = searchParams.get('sort');
  const initialSort: JobSortBy =
    rawSort === 'title-asc' || rawSort === 'company-asc' ? rawSort : 'newest';
  const rawPage = Number(searchParams.get('page'));
  const initialPage = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<JobSortBy>(initialSort);
  const [page, setPage] = useState(initialPage);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedSearch.trim()) {
      next.set('search', debouncedSearch.trim());
    }
    if (category && category !== 'all') {
      next.set('category', category);
    }
    if (sortBy !== 'newest') {
      next.set('sort', sortBy);
    }
    if (page > 1) {
      next.set('page', String(page));
    }
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, category, sortBy, page, setSearchParams]);

  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob);

  const { data, isLoading, isFetching, error, refetch } = useJobs({
    search: debouncedSearch,
    category,
    sortBy,
    page,
    pageSize: 6,
  });
  const categoriesQuery = useJobCategories();

  const handleToggleSave = (job: Job) => {
    const exists = savedJobIds.includes(job.id);
    toggleSavedJob(job);
    onNotify(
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
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Актуальні вакансії</h2>
        <span className="text-xs text-gray-500">
          Знайдено: {data?.total ?? 0}
        </span>
      </div>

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
          onNotify('Список вакансій оновлено', 'info');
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
  );
};