import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { useJobCategories } from '../hooks/useJobCategories';
import { useJobBoardStore } from '../store/useJobBoardStore';
import { JobFilters } from '../components/JobFilters';
import { JobCard } from '../components/JobCard';
import { AsyncStateView } from '../components/AsyncStateView';
import { Pagination } from '../components/Pagination';
import { ConfirmModal } from '../components/ConfirmModal';
import type { Job, JobSortBy } from '../types/job';

interface JobsPageProps {
  onNotify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export const JobsPage = ({ onNotify }: JobsPageProps) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') ?? '';
  const initialCategory = searchParams.get('category') ?? 'all';
  const initialTypes = searchParams.get('types')
    ? searchParams.get('types')!.split(',').filter(Boolean)
    : [];
  const initialMinSalary = searchParams.get('minSalary') ?? '';
  const initialMaxSalary = searchParams.get('maxSalary') ?? '';
  const rawSort = searchParams.get('sort');
  const initialSort: JobSortBy =
    rawSort === 'title-asc' || rawSort === 'company-asc' ? rawSort : 'newest';
  const rawPage = Number(searchParams.get('page'));
  const initialPage = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [jobTypes, setJobTypes] = useState<string[]>(initialTypes);
  const [minSalary, setMinSalary] = useState(initialMinSalary);
  const [maxSalary, setMaxSalary] = useState(initialMaxSalary);
  const [sortBy, setSortBy] = useState<JobSortBy>(initialSort);
  const [page, setPage] = useState(initialPage);
  const [jobToRemove, setJobToRemove] = useState<Job | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (search.trim()) next.set('search', search.trim());
    if (category && category !== 'all') next.set('category', category);
    if (jobTypes.length > 0) next.set('types', jobTypes.join(','));
    if (minSalary.trim()) next.set('minSalary', minSalary.trim());
    if (maxSalary.trim()) next.set('maxSalary', maxSalary.trim());
    if (sortBy !== 'newest') next.set('sort', sortBy);
    if (page > 1) next.set('page', String(page));

    setSearchParams(next, { replace: true });
  }, [search, category, jobTypes, minSalary, maxSalary, sortBy, page, setSearchParams]);

  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob);

  const parsedMin = minSalary.trim() !== '' ? Number(minSalary) : null;
  const parsedMax = maxSalary.trim() !== '' ? Number(maxSalary) : null;

  const { data, isLoading, isFetching, error, refetch } = useJobs({
    search,
    category,
    jobTypes,
    minSalary: parsedMin !== null && !Number.isNaN(parsedMin) ? parsedMin : null,
    maxSalary: parsedMax !== null && !Number.isNaN(parsedMax) ? parsedMax : null,
    sortBy,
    page,
    pageSize: 6,
  });
  const categoriesQuery = useJobCategories();

  const handleToggleJobType = (type: string) => {
    setJobTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
    setPage(1);
  };

  const handleToggleSave = (job: Job) => {
    const exists = savedJobIds.includes(job.id);
    if (exists) {
      setJobToRemove(job);
      return;
    }
    toggleSavedJob(job);
    onNotify('Вакансію збережено', 'info');
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('all');
    setJobTypes([]);
    setMinSalary('');
    setMaxSalary('');
    setSortBy('newest');
    setPage(1);
  };

  const hasActiveFilters =
    search.trim().length > 0 ||
    category !== 'all' ||
    jobTypes.length > 0 ||
    minSalary.trim().length > 0 ||
    maxSalary.trim().length > 0 ||
    sortBy !== 'newest';

  const jobs = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 xl:col-span-3">
          <JobFilters
            category={category}
            jobTypes={jobTypes}
            minSalary={minSalary}
            maxSalary={maxSalary}
            categories={categoriesQuery.data ?? []}
            hasActiveFilters={hasActiveFilters}
            onCategoryChange={(val) => {
              setCategory(val);
              setPage(1);
            }}
            onToggleJobType={handleToggleJobType}
            onMinSalaryChange={(val) => {
              setMinSalary(val);
              setPage(1);
            }}
            onMaxSalaryChange={(val) => {
              setMaxSalary(val);
              setPage(1);
            }}
            onReset={handleResetFilters}
          />
        </div>

        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          <section className="bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-700 dark:to-indigo-800 text-white rounded-2xl p-6 shadow-xs space-y-4">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold">
                Знайдіть роботу своєї мрії тут!
              </h1>
              <p className="text-sm text-blue-100">
                Переглядайте актуальні віддалені вакансії, зберігайте цікаві пропозиції та відстежуйте свої подачі.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearch(searchInput);
                setPage(1);
              }}
              className="bg-white dark:bg-slate-900 rounded-xl p-1.5 flex items-center gap-2 shadow-xs"
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
                placeholder="Пошук вакансії, компанії або технології..."
                aria-label="Пошук вакансії"
                className="flex-1 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer shrink-0"
              >
                Знайти
              </button>
            </form>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <p className="text-sm text-gray-600 dark:text-slate-300">
              Знайдено вакансій:{' '}
              <span className="font-bold text-gray-900 dark:text-white">
                {data?.total ?? 0}
              </span>
            </p>

            <div className="flex items-center gap-2">
              <label
                htmlFor="jobs-sort"
                className="text-xs text-gray-500 dark:text-slate-400"
              >
                Сортування:
              </label>
              <select
                id="jobs-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as JobSortBy);
                  setPage(1);
                }}
                className="pl-3 pr-8 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-gray-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">Спочатку новіші</option>
                <option value="title-asc">Назва (A–Z)</option>
                <option value="company-asc">Компанія (A–Z)</option>
              </select>
            </div>
          </div>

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
            <div className="space-y-4">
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
      </div>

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
    </>
  );
};