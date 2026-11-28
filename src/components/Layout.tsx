import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useJobBoardStore } from '../store/useJobBoardStore';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applications = useJobBoardStore((state) => state.applications);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
          <NavLink
            to="/jobs"
            className="text-xl font-bold text-gray-800 hover:text-blue-600"
          >
            Job Board
          </NavLink>

          <nav className="flex items-center gap-2 text-sm">
            <NavLink
              to="/jobs"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-md font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`
              }
            >
              Вакансії
            </NavLink>

            <NavLink
              to="/applications"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-md font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`
              }
            >
              Збережені ({savedJobIds.length}) та подачі ({Object.keys(applications).length})
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto py-8 px-4">
        {children}
      </main>
    </div>
  );
};