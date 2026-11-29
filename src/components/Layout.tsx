import { useEffect, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useJobBoardStore } from '../store/useJobBoardStore';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applicationsCount = useJobBoardStore(
    (state) => Object.keys(state.applications).length
  );
  const theme = useJobBoardStore((state) => state.theme);
  const toggleTheme = useJobBoardStore((state) => state.toggleTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const isDark = theme === 'dark';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-gray-900 dark:text-slate-100 flex flex-col transition-colors">
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-30 transition-colors">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap justify-between items-center gap-3">
          <NavLink to="/jobs" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold text-base flex items-center justify-center">
              JB
            </div>
            <div>
              <span className="text-lg font-bold text-gray-900 dark:text-white block leading-none">
                JobBoard
              </span>
            </div>
          </NavLink>

          <div className="flex flex-wrap items-center gap-2.5">
            <nav
              aria-label="Основна навігація"
              className="flex flex-wrap items-center gap-1.5 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl"
            >
              <NavLink
                to="/jobs"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`
                }
              >
                Каталог вакансій
              </NavLink>

              <NavLink
                to="/saved"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`
                }
              >
                Збережені ({savedJobIds.length})
              </NavLink>

              <NavLink
                to="/applications"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`
                }
              >
                Мої подачі ({applicationsCount})
              </NavLink>
            </nav>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
              aria-pressed={isDark}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {isDark ? 'Світла тема' : 'Темна тема'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto py-7 px-4">
        {children}
      </main>

      <footer className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 mt-10 transition-colors">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap justify-between items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
          <span>JobBoard — каталог віддалених вакансій та облік відгуків</span>
          <span>Дані вакансій: Remotive API</span>
        </div>
      </footer>
    </div>
  );
};