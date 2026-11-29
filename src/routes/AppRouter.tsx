import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import type { ToastItemData } from '../components/ToastContainer';

const JobsPage = lazy(() =>
  import('../pages/JobsPage').then((m) => ({ default: m.JobsPage }))
);
const JobDetailsPage = lazy(() =>
  import('../pages/JobDetailsPage').then((m) => ({ default: m.JobDetailsPage }))
);
const SavedJobsPage = lazy(() =>
  import('../pages/SavedJobsPage').then((m) => ({ default: m.SavedJobsPage }))
);
const ApplicationsPage = lazy(() =>
  import('../pages/ApplicationsPage').then((m) => ({ default: m.ApplicationsPage }))
);
const NotFoundPage = lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

interface AppRouterProps {
  onNotify: (text: string, type?: ToastItemData['type']) => void;
}

export const AppRouter = ({ onNotify }: AppRouterProps) => {
  return (
    <Suspense
      fallback={
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-gray-500 dark:text-slate-400">
          Завантаження сторінки...
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Navigate to="/jobs" replace />} />
        <Route path="/jobs" element={<JobsPage onNotify={onNotify} />} />
        <Route
          path="/jobs/:jobId"
          element={<JobDetailsPage onNotify={onNotify} />}
        />
        <Route path="/saved" element={<SavedJobsPage onNotify={onNotify} />} />
        <Route
          path="/applications"
          element={<ApplicationsPage onNotify={onNotify} />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};