import { Link, useParams } from 'react-router-dom';
import { useJobDetails, useRelatedJobs } from '../hooks/useJobs';
import { useJobBoardStore } from '../store/useJobBoardStore';
import { AsyncStateView } from '../components/AsyncStateView';
import { StatusBadge } from '../components/StatusBadge';
import { ApplicationForm } from '../components/ApplicationForm';
import { formatJobDate } from '../utils/jobHelpers';
import type { JobApplicationFormValues } from '../schemas/applicationSchema';

interface JobDetailsPageProps {
  onNotify: (text: string, type?: 'success' | 'info' | 'error') => void;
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

  if (!validId) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 text-center space-y-3">
        <p className="text-red-600 font-medium">Некоректний ідентифікатор вакансії.</p>
        <Link
          to="/jobs"
          className="inline-block px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Повернутися до каталогу
        </Link>
      </div>
    );
  }

  const isSaved = job ? savedJobIds.includes(job.id) : false;
  const existingRecord = job ? applications[job.id] : undefined;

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
    <div className="space-y-6">
      <div>
        <Link
          to="/jobs"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Назад до списку вакансій
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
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
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 pb-5 border-b border-gray-200">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-md">
                      {job.category}
                    </span>
                    <span className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-md">
                      {job.jobType}
                    </span>
                    {existingRecord && <StatusBadge status={existingRecord.status} />}
                  </div>

                  <h2 className="text-2xl font-bold text-gray-900">{job.title}</h2>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium text-gray-800">{job.companyName}</span> •{' '}
                    {job.location} • Опубліковано {formatJobDate(job.publishedAt)}
                  </p>
                  {job.salary !== 'Не вказано' && (
                    <p className="text-sm font-semibold text-emerald-700">
                      Зарплата: {job.salary}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toggleSavedJob(job);
                    onNotify(
                      isSaved ? 'Видалено зі збереженого' : 'Вакансію збережено',
                      'info'
                    );
                  }}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg shrink-0 transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isSaved ? 'Видалити зі збереженого' : 'Зберегти'}
                </button>
              </div>

              <ApplicationForm
                job={job}
                existingRecord={existingRecord}
                onSubmitRecord={handleSaveApplication}
              />

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Опис вакансії
                </h3>
                <div
                  className="prose prose-sm max-w-none text-gray-700 space-y-3 overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: job.descriptionHtml }}
                />
              </div>

              {relatedQuery.data && relatedQuery.data.length > 0 && (
                <div className="pt-5 border-t border-gray-200">
                  <h3 className="text-base font-semibold text-gray-900 mb-3">
                    Схожі вакансії у категорії «{job.category}»
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {relatedQuery.data.map((item) => (
                      <Link
                        key={item.id}
                        to={`/jobs/${item.id}`}
                        className="border border-gray-200 rounded-lg p-3 hover:border-blue-400 transition-colors block"
                      >
                        <p className="font-medium text-sm text-gray-900 line-clamp-2">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {item.companyName}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </AsyncStateView>
      </div>
    </div>
  );
};