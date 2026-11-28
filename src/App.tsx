import { useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { useJobBoardStore } from './store/useJobBoardStore';
import { JobsPage } from './pages/JobsPage';
import { JobDetailsPage } from './pages/JobDetailsPage';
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
            <Link to="/jobs" className="text-xl font-bold text-gray-800 hover:text-blue-600">
              Job Board
            </Link>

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
          <Routes>
            <Route path="/" element={<Navigate to="/jobs" replace />} />
            <Route path="/jobs" element={<JobsPage onNotify={pushToast} />} />
            <Route path="/jobs/:jobId" element={<JobDetailsPage onNotify={pushToast} />} />
          </Routes>
        </main>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </BrowserRouter>
  );
}

export default App;