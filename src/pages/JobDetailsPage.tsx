import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useJobDetails, useRelatedJobs } from '../hooks/useJobs';
import { useJobBoardStore } from '../store/useJobBoardStore';
import { AsyncStateView } from '../components/AsyncStateView';
import { StatusBadge } from '../components/StatusBadge';
import { ApplicationForm } from '../components/ApplicationForm';
import { ConfirmModal } from '../components/ConfirmModal';
import { formatJobDate } from '../utils/jobHelpers';
import type { JobApplicationFormValues } from '../schemas/applicationSchema';

interface JobDetailsPageProps {
  onNotify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

function formatJobTypeLabel(jobType: string): string {
  return jobType
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export const JobDetailsPage = ({ onNotify }: JobDetailsPageProps) => {
  const { jobId } = useParams();
  const numericId = Number(jobId);
  const validId = Number.isInteger(numericId) && numericId > 0 ? numericId : null;

  const { data: job, isLoading, error, refetch } = useJobDetails(validId);
  const relatedQuery = useRelatedJobs(job?.category ?? '', validId);

  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applications = useJobBoardStore((state) => state.applications);
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob);
  const upsertApplication = useJobBoardStore((state) => state.upsertApplication);

  const [confirmRemoveSaved, setConfirmRemoveSaved] = useState(false);

  if (!validId) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-3">
        <p className="text-red-600 dark:text-red-400 font-medium">
          Некоректний ідентифікатор вакансії.
        </p>
        <Link
          to="/jobs"
          className="inline-block px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Повернутися до каталогу
        </Link>
      </div>
    );
  }

  const isSaved = job ? savedJobIds.includes(job.id) : false;
  const existingRecord = job ? applications[job.id] : undefined;
  const initial = job?.companyName.charAt(0).toUpperCase() || 'J';

  const handleSaveApplication = (values: JobApplicationFormValues) => {
    if (!job) return;
    upsertApplication({
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.companyName,
      category: job.category,
      status: values.status,
      note: values.note
        ? `${values.fullName} (${values.email}): ${values.note}`
        : `${values.fullName} (${values.email})`,
    });
    onNotify('Запис про подачу збережено', 'success');
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 px-3.5 py-1.5 rounded-lg transition-colors"
        >
          ← Назад до каталогу вакансій
        </Link>
      </div>

      <AsyncStateView
        isLoading={isLoading}
        error={error ? error.message : null}
        isEmpty={!isLoading && !error && !job}
        loadingText="Завантаження деталей вакансії..."
        emptyText="Вакансію не знайдено або вона вже закрита."
        onRetry={() => {
          void refetch();
        }}
      >
        {job && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  {job.companyLogo ? (
                    <img
                      src={job.companyLogo}
                      alt={job.companyName}
                      className="w-12 h-12 rounded-xl object-contain border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 p-1.5 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900 font-bold text-lg flex items-center justify-center shrink-0">
                      {initial}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-bold text-xl text-gray-900 dark:text-white">
                        {job.title}
                      </h1>
                      <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                        {job.category}
                      </span>
                      {existingRecord && <StatusBadge status={existingRecord.status} />}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                      {job.companyName}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (isSaved) {
                      setConfirmRemoveSaved(true);
                      return;
                    }
                    toggleSavedJob(job);
                    onNotify('Вакансію збережено', 'info');
                  }}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/70 hover:bg-red-100 dark:hover:bg-red-900/60'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isSaved ? 'Видалити зі збереженого' : 'Зберегти'}
                </button>
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-medium text-gray-700 dark:text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    {formatJobTypeLabel(job.jobType)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-gray-400 dark:bg-slate-500" />
                    {job.location}
                  </span>
                  <span>Опубліковано {formatJobDate(job.publishedAt)}</span>
                </div>

                <div className="text-sm">
                  {job.salary !== 'Не вказано' ? (
                    <span className="font-bold text-gray-900 dark:text-white">
                      {job.salary}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400 dark:text-slate-500">
                      Зарплата не вказана
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors">
                <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-gray-200 dark:border-slate-800">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Опис позиції та вимоги
                  </h2>
                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-md">
                    {job.category}
                  </span>
                </div>

                <div
                  className="job-description text-sm text-gray-700 dark:text-slate-300 overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: job.descriptionHtml }}
                />
              </div>

              <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors">
                  <ApplicationForm
                    job={job}
                    existingRecord={existingRecord}
                    onSubmitRecord={handleSaveApplication}
                  />
                </div>

                {relatedQuery.data && relatedQuery.data.length > 0 && (
                  <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3 transition-colors">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                      Схожі вакансії ({job.category})
                    </h3>
                    <div className="space-y-2.5">
                      {relatedQuery.data.map((item) => (
                        <Link
                          key={item.id}
                          to={`/jobs/${item.id}`}
                          className="border border-gray-200 dark:border-slate-700 rounded-xl p-3 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-slate-800/70 transition-colors block"
                        >
                          <p className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1">
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                            {item.companyName}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </AsyncStateView>

      <ConfirmModal
        isOpen={confirmRemoveSaved}
        title="Видалити вакансію зі збереженого?"
        description={
          job
            ? `Ви дійсно хочете видалити «${job.title}» (${job.companyName}) зі збережених вакансій?`
            : ''
        }
        onConfirm={() => {
          if (!job) return;
          toggleSavedJob(job);
          setConfirmRemoveSaved(false);
          onNotify('Видалено зі збереженого', 'info');
        }}
        onCancel={() => setConfirmRemoveSaved(false)}
      />
    </div>
  );
};