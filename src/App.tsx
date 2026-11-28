import { useState } from 'react';
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useJobBoardStore } from './store/useJobBoardStore';
import { JobsPage } from './pages/JobsPage';
import { JobDetailsPage } from './pages/JobDetailsPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { ToastContainer, type ToastItemData } from './components/ToastContainer';

export function App() {
  const [toasts, setToasts] = useState<ToastItemData[]>([]);
  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applications = useJobBoardStore((state) => state.applications);

  const pushToast = (text: string, type: ToastItemData['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <BrowserRouter>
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
          <Routes>
            <Route path="/" element={<Navigate to="/jobs" replace />} />
            <Route path="/jobs" element={<JobsPage onNotify={pushToast} />} />
            <Route
              path="/jobs/:jobId"
              element={<JobDetailsPage onNotify={pushToast} />}
            />
            <Route
              path="/applications"
              element={<ApplicationsPage onNotify={pushToast} />}
            />
          </Routes>
        </main>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </BrowserRouter>
  );
}

export default App;