import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { useJobBoardStore } from '../store/useJobBoardStore';
import { StatusBadge } from '../components/StatusBadge';
import { CustomApplicationForm } from '../components/CustomApplicationForm';
import { ConfirmModal } from '../components/ConfirmModal';
import type { ApplicationStatus, JobApplicationRecord } from '../types/job';
import type { CustomApplicationFormValues } from '../schemas/applicationSchema';

interface ApplicationsPageProps {
  onNotify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export const ApplicationsPage = ({ onNotify }: ApplicationsPageProps) => {
  const applications = useJobBoardStore((state) => state.applications);
  const upsertApplication = useJobBoardStore((state) => state.upsertApplication);
  const updateApplicationStatus = useJobBoardStore(
    (state) => state.updateApplicationStatus
  );
  const removeApplication = useJobBoardStore((state) => state.removeApplication);

  const [applicationToRemove, setApplicationToRemove] =
    useState<JobApplicationRecord | null>(null);

  const { data } = useJobs({ page: 1, pageSize: 200 });
  const allJobs = data?.items ?? [];
  const applicationList = Object.values(applications);

  const appliedCount = applicationList.filter((i) => i.status === 'applied').length;
  const interviewCount = applicationList.filter((i) => i.status === 'interview').length;
  const offerCount = applicationList.filter((i) => i.status === 'offer').length;
  const rejectedCount = applicationList.filter((i) => i.status === 'rejected').length;

  const handleAddCustom = (values: CustomApplicationFormValues) => {
    const customId = Date.now();
    upsertApplication({
      jobId: customId,
      jobTitle: values.jobTitle,
      companyName: values.companyName,
      category: values.category,
      status: values.status,
      note: values.note,
    });
    onNotify('Власну подачу додано до трекера', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-md mb-1.5">
              Трекер кар&apos;єри
            </span>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Мої подачі та етапи відбору
            </h1>
          </div>
          <Link
            to="/jobs"
            className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Перейти до каталогу
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/70 rounded-xl p-3">
            <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">
              Подано
            </p>
            <p className="text-xl font-bold text-blue-900 dark:text-blue-100 mt-0.5">
              {appliedCount}
            </p>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-900/70 rounded-xl p-3">
            <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
              Співбесіда
            </p>
            <p className="text-xl font-bold text-amber-900 dark:text-amber-100 mt-0.5">
              {interviewCount}
            </p>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/70 rounded-xl p-3">
            <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
              Оффер
            </p>
            <p className="text-xl font-bold text-emerald-900 dark:text-emerald-100 mt-0.5">
              {offerCount}
            </p>
          </div>
          <div className="bg-red-50 dark:bg-red-950/50 border border-red-100 dark:border-red-900/70 rounded-xl p-3">
            <p className="text-xs text-red-700 dark:text-red-300 font-medium">
              Відмова
            </p>
            <p className="text-xl font-bold text-red-900 dark:text-red-100 mt-0.5">
              {rejectedCount}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors">
          <CustomApplicationForm onAddApplication={handleAddCustom} />
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4 transition-colors">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Список зафіксованих подач ({applicationList.length})
          </h2>

          {applicationList.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 dark:bg-slate-800/50 border border-dashed border-gray-300 dark:border-slate-700 rounded-xl px-4">
              <p className="text-sm text-gray-600 dark:text-slate-400">
                Поки немає жодної зафіксованої подачі. Відгукніться на вакансію в каталозі або додайте запис через форму ліворуч.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {applicationList.map((record) => {
                const isApiJob = allJobs.some((item) => item.id === record.jobId);

                return (
                  <div
                    key={record.jobId}
                    className="border border-gray-200 dark:border-slate-700 rounded-xl p-4 bg-gray-50/50 dark:bg-slate-800/50 space-y-3"
                  >
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        {isApiJob ? (
                          <Link
                            to={`/jobs/${record.jobId}`}
                            className="font-semibold text-base text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400"
                          >
                            {record.jobTitle}
                          </Link>
                        ) : (
                          <h3 className="font-semibold text-base text-gray-900 dark:text-white">
                            {record.jobTitle}
                          </h3>
                        )}
                        <p className="text-xs text-gray-600 dark:text-slate-400 mt-0.5">
                          {record.companyName} • {record.category} • Оновлено{' '}
                          {record.updatedAt}
                        </p>
                      </div>

                      <StatusBadge status={record.status} />
                    </div>

                    {record.note && (
                      <p className="text-xs text-gray-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-2">
                        {record.note}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-gray-200/70 dark:border-slate-700/70">
                      <select
                        aria-label={`Статус для ${record.jobTitle}`}
                        value={record.status}
                        onChange={(e) => {
                          updateApplicationStatus(
                            record.jobId,
                            e.target.value as ApplicationStatus
                          );
                          onNotify('Статус подачі оновлено', 'info');
                        }}
                        className="pl-3 pr-8 py-1.5 text-xs bg-white dark:bg-slate-900 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="applied">Подано</option>
                        <option value="interview">Співбесіда</option>
                        <option value="offer">Оффер</option>
                        <option value="rejected">Відмова</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => setApplicationToRemove(record)}
                        className="px-3 py-1.5 text-xs font-medium bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/70 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/60 cursor-pointer"
                      >
                        Видалити
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(applicationToRemove)}
        title="Видалити запис про подачу?"
        description={
          applicationToRemove
            ? `Ви дійсно хочете видалити подачу на позицію «${applicationToRemove.jobTitle}» (${applicationToRemove.companyName})?`
            : ''
        }
        onConfirm={() => {
          if (!applicationToRemove) return;
          removeApplication(applicationToRemove.jobId);
          setApplicationToRemove(null);
          onNotify('Подачу видалено', 'info');
        }}
        onCancel={() => setApplicationToRemove(null)}
      />
    </div>
  );
};