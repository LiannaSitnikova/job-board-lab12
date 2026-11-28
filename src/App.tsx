import { useJobBoardStore } from './store/useJobBoardStore';

export function App() {
  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applications = useJobBoardStore((state) => state.applications);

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
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Каталог вакансій</h2>
        </div>
      </main>
    </div>
  );
}

export default App;