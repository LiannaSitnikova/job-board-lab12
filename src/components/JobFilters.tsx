import type { JobCategoryItem } from '../types/job';

interface JobFiltersProps {
  category: string;
  jobTypes: string[];
  minSalary: string;
  maxSalary: string;
  categories: JobCategoryItem[];
  hasActiveFilters: boolean;
  onCategoryChange: (value: string) => void;
  onToggleJobType: (type: string) => void;
  onMinSalaryChange: (value: string) => void;
  onMaxSalaryChange: (value: string) => void;
  onReset: () => void;
}

const JOB_TYPE_OPTIONS = [
  { value: 'full_time', label: 'Full-Time' },
  { value: 'part_time', label: 'Part-Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'freelance', label: 'Freelance' },
];

export const JobFilters = ({
  category,
  jobTypes,
  minSalary,
  maxSalary,
  categories,
  hasActiveFilters,
  onCategoryChange,
  onToggleJobType,
  onMinSalaryChange,
  onMaxSalaryChange,
  onReset,
}: JobFiltersProps) => {
  return (
    <aside className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-6 transition-colors">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">
          Фільтри
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
          >
            Скинути все
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
            Зарплата ($k / рік)
          </h3>
          <span className="text-[11px] text-gray-400 dark:text-slate-500">
            у тис. $
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="salary-min" className="sr-only">
              Зарплата від (у тисячах)
            </label>
            <input
              id="salary-min"
              type="number"
              min={0}
              step={1}
              value={minSalary}
              onChange={(e) => onMinSalaryChange(e.target.value)}
              placeholder="Від (напр. 47)"
              className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="salary-max" className="sr-only">
              Зарплата до (у тисячах)
            </label>
            <input
              id="salary-max"
              type="number"
              min={0}
              step={1}
              value={maxSalary}
              onChange={(e) => onMaxSalaryChange(e.target.value)}
              placeholder="До (напр. 170)"
              className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-gray-100 dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
          Тип роботи
        </h3>
        <div className="space-y-2">
          {JOB_TYPE_OPTIONS.map((option) => {
            const checked = jobTypes.includes(option.value);
            return (
              <label
                key={option.value}
                className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-slate-300 cursor-pointer select-none hover:text-gray-900 dark:hover:text-white"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleJobType(option.value)}
                  className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-gray-100 dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
          Категорії
        </h3>
        <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
          <label className="flex items-center justify-between gap-2 text-sm text-gray-700 dark:text-slate-300 py-1 cursor-pointer select-none hover:text-gray-900 dark:hover:text-white">
            <span className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={category === 'all'}
                onChange={() => onCategoryChange('all')}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>Усі категорії</span>
            </span>
          </label>

          {categories.map((item) => {
            const checked = category === item.name;
            return (
              <label
                key={item.id}
                className="flex items-center justify-between gap-2 text-sm text-gray-700 dark:text-slate-300 py-1 cursor-pointer select-none hover:text-gray-900 dark:hover:text-white"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onCategoryChange(checked ? 'all' : item.name)
                    }
                    className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-blue-600 focus:ring-blue-500 shrink-0 cursor-pointer"
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="text-xs text-gray-400 dark:text-slate-500 shrink-0">
                  {item.jobsCount}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
};