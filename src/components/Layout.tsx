import type { ReactNode } from 'react';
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

  return (
    <div className="min-h-screen bg-slate-100 text-gray-900 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap justify-between items-center gap-3">
          <NavLink to="/jobs" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold text-base flex items-center justify-center">
              JB
            </div>
            <div>
              <span className="text-lg font-bold text-gray-900 block leading-none">
                JobBoard
              </span>
            </div>
          </NavLink>

          <nav
            aria-label="Основна навігація"
            className="flex flex-wrap items-center gap-1.5 bg-gray-100 p-1 rounded-xl"
          >
            <NavLink
              to="/jobs"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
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
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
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
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`
              }
            >
              Мої подачі ({applicationsCount})
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto py-7 px-4">
        {children}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap justify-between items-center gap-2 text-xs text-gray-500">
          <span>JobBoard — каталог віддалених вакансій та облік відгуків</span>
          <span>Дані вакансій: Remotive API</span>
        </div>
      </footer>
    </div>
  );
};