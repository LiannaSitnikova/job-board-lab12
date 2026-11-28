import { useState } from 'react';
import { useJobBoardStore } from './store/useJobBoardStore';
import { StatusBadge } from './components/StatusBadge';
import { AsyncStateView } from './components/AsyncStateView';
import { ToastContainer, type ToastItemData } from './components/ToastContainer';

export function App() {
  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applications = useJobBoardStore((state) => state.applications);
  const [previewMode, setPreviewMode] = useState<'ready' | 'error'>('ready');
  const [toasts, setToasts] = useState<ToastItemData[]>([]);

  const pushToast = (text: string, type: ToastItemData['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Job Board</h1>
            <p className="text-xs text-gray-500">Пошук вакансій та трекер подач</p>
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
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Каталог вакансій</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPreviewMode('ready')}
                className="px-3 py-1.5 text-xs font-medium bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 cursor-pointer"
              >
                Звичайний стан
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('error')}
                className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded-md hover:bg-red-100 cursor-pointer"
              >
                Тест помилки
              </button>
              <button
                type="button"
                onClick={() => pushToast('Перевірка сповіщення працює', 'success')}
                className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
              >
                Toast
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-5">
            <StatusBadge status="saved" />
            <StatusBadge status="applied" />
            <StatusBadge status="interview" />
            <StatusBadge status="offer" />
            <StatusBadge status="rejected" />
          </div>

          <AsyncStateView
            isLoading={false}
            error={previewMode === 'error' ? 'Тестова помилка завантаження' : null}
            isEmpty={false}
            onRetry={() => {
              setPreviewMode('ready');
              pushToast('Повторний запит виконано', 'info');
            }}
          >
            <p className="text-sm text-gray-500">
            </p>
          </AsyncStateView>
        </div>
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;