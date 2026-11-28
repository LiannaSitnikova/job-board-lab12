import type { JobCategoryItem, JobSortBy } from '../types/job';

interface JobFiltersProps {
  search: string;
  category: string;
  sortBy: JobSortBy;
  categories: JobCategoryItem[];
  isFetching: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: JobSortBy) => void;
  onReset: () => void;
  onRefresh: () => void;
}

export const JobFilters = ({
  search,
  category,
  sortBy,
  categories,
  isFetching,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onReset,
  onRefresh,
}: JobFiltersProps) => {
  const hasActiveFilters =
    search.trim().length > 0 || category !== 'all' || sortBy !== 'newest';

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-5 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Пошук за назвою або компанією..."
          aria-label="Пошук вакансій"
          className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Фільтр за категорією"
          className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Усі категорії</option>
          {categories.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name} ({item.jobsCount})
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as JobSortBy)}
          aria-label="Сортування вакансій"
          className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="newest">Спочатку новіші</option>
          <option value="title-asc">Назва (А–Я)</option>
          <option value="company-asc">Компанія (А–Я)</option>
        </select>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-gray-500">
        <span>{isFetching ? 'Оновлення списку...' : 'Дані актуальні'}</span>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-300 text-gray-600 rounded-md hover:bg-gray-100 cursor-pointer"
            >
              Скинути фільтри
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
          >
            {isFetching ? 'Оновлення...' : 'Оновити'}
          </button>
        </div>
      </div>
    </div>
  );
};