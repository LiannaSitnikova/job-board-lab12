import type { Job } from '../types/job';
import { formatJobDate } from '../utils/jobHelpers';

interface JobCardProps {
  job: Job;
  isSaved: boolean;
  onToggleSave: (job: Job) => void;
}

export const JobCard = ({ job, isSaved, onToggleSave }: JobCardProps) => {
  const initial = job.companyName.charAt(0).toUpperCase() || 'J';

  return (
    <article className="border border-gray-200 border-l-4 border-l-blue-500 rounded-xl p-5 bg-white shadow-xs hover:shadow-sm transition-shadow flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div className="flex items-start gap-3.5 min-w-0">
        {job.companyLogo ? (
          <img
            src={job.companyLogo}
            alt={job.companyName}
            className="w-11 h-11 rounded-lg object-contain border border-gray-200 bg-gray-50 p-1 shrink-0 mt-0.5"
          />
        ) : (
          <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-bold text-base flex items-center justify-center shrink-0 mt-0.5">
            {initial}
          </div>
        )}

        <div className="space-y-2 min-w-0">
          <div>
            <h3 className="font-semibold text-base text-gray-900 leading-snug">
              {job.title}
            </h3>
            <p className="text-sm text-gray-600 mt-0.5">
              {job.companyName} • {job.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md font-medium">
              {job.category}
            </span>
            {job.salary !== 'Не вказано' && (
              <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md font-medium">
                {job.salary}
              </span>
            )}
            <span className="text-gray-500">
              {formatJobDate(job.publishedAt)}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onToggleSave(job)}
        className={`px-4 py-2 text-xs font-semibold rounded-lg shrink-0 transition-colors cursor-pointer self-start sm:self-center ${
          isSaved
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
        }`}
      >
        {isSaved ? 'Збережено' : 'Зберегти'}
      </button>
    </article>
  );
};