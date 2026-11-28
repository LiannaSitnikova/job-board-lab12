import { Link } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { useJobBoardStore } from '../store/useJobBoardStore';
import { StatusBadge } from '../components/StatusBadge';
import { CustomApplicationForm } from '../components/CustomApplicationForm';
import type { ApplicationStatus } from '../types/job';
import type { CustomApplicationFormValues } from '../schemas/applicationSchema';

interface ApplicationsPageProps {
  onNotify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export const ApplicationsPage = ({ onNotify }: ApplicationsPageProps) => {
  const savedJobIds = useJobBoardStore((state) => state.savedJobIds);
  const applications = useJobBoardStore((state) => state.applications);
  const toggleSavedJob = useJobBoardStore((state) => state.toggleSavedJob);
  const upsertApplication = useJobBoardStore((state) => state.upsertApplication);
  const updateApplicationStatus = useJobBoardStore(
    (state) => state.updateApplicationStatus
  );
  const removeApplication = useJobBoardStore((state) => state.removeApplication);

  const { data } = useJobs({ page: 1, pageSize: 200 });
  const allJobs = data?.items ?? [];

  const savedJobs = allJobs.filter((job) => savedJobIds.includes(job.id));
  const applicationList = Object.values(applications);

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
      <div className="bg-white rounded-xl shadow-md p-6 space-y-5">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h2 className="text-2xl font-bold text-gray-800">
            Мої подачі ({applicationList.length})
          </h2>
          <Link
            to="/jobs"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            + Знайти вакансії
          </Link>
        </div>

        <CustomApplicationForm onAddApplication={handleAddCustom} />

        {applicationList.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 border border-dashed border-gray-300 rounded-lg">
            <p className="text-sm text-gray-500">
              Поки немає жодної зафіксованої подачі. Відгукніться на вакансію з
              каталогу або додайте власну форму вище.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {applicationList.map((record) => {
              const isApiJob = allJobs.some((item) => item.id === record.jobId);

              return (
                <div
                  key={record.jobId}
                  className="border border-gray-200 rounded-xl p-4 bg-white flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {isApiJob ? (
                        <Link
                          to={`/jobs/${record.jobId}`}
                          className="font-semibold text-base text-gray-900 hover:text-blue-600"
                        >
                          {record.jobTitle}
                        </Link>
                      ) : (
                        <h3 className="font-semibold text-base text-gray-900">
                          {record.jobTitle}
                        </h3>
                      )}
                      <StatusBadge status={record.status} />
                    </div>

                    <p className="text-sm text-gray-600">
                      {record.companyName} • {record.category} • Оновлено{' '}
                      {record.updatedAt}
                    </p>

                    {record.note && (
                      <p className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-md px-3 py-2 mt-1">
                        {record.note}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                      className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="applied">Подано</option>
                      <option value="interview">Співбесіда</option>
                      <option value="offer">Оффер</option>
                      <option value="rejected">Відмова</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        removeApplication(record.jobId);
                        onNotify('Подачу видалено', 'info');
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded-md hover:bg-red-100 cursor-pointer"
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

      <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
        <h2 className="text-xl font-bold text-gray-800">
          Збережені вакансії ({savedJobIds.length})
        </h2>

        {savedJobs.length === 0 ? (
          <p className="text-sm text-gray-500">
            Збережених вакансій поки немає. Натисніть «Зберегти» на будь-якій
            картці в каталозі.
          </p>
        ) : (
          <div className="space-y-3">
            {savedJobs.map((job) => (
              <div
                key={job.id}
                className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3"
              >
                <div>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="font-semibold text-sm text-gray-900 hover:text-blue-600"
                  >
                    {job.title}
                  </Link>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {job.companyName} • {job.location}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200"
                  >
                    Детальніше
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      toggleSavedJob(job);
                      onNotify('Видалено зі збереженого', 'info');
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-700 border border-red-200 rounded-md hover:bg-red-100 cursor-pointer"
                  >
                    Видалити зі збереженого
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};