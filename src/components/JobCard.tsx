import { Link } from 'react-router-dom';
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
            <Link
              to={`/jobs/${job.id}`}
              className="font-semibold text-base text-gray-900 hover:text-blue-600 leading-snug block"
            >
              {job.title}
            </Link>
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

      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
        <Link
          to={`/jobs/${job.id}`}
          className="px-3.5 py-2 text-xs font-medium rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors"
        >
          Детальніше
        </Link>

        <button
          type="button"
          onClick={() => onToggleSave(job)}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            isSaved
              ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isSaved ? 'Видалити зі збереженого' : 'Зберегти'}
        </button>
      </div>
    </article>
  );
};