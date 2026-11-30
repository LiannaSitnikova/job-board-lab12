import { Link } from 'react-router-dom';
import type { Job } from '../types/job';
import { formatJobDate } from '../utils/jobHelpers';

interface JobCardProps {
  job: Job;
  isSaved: boolean;
  onToggleSave: (job: Job) => void;
}

function getPlainExcerpt(html: string): string {
  const withoutTags = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

  if (withoutTags.length <= 155) {
    return withoutTags;
  }
  return `${withoutTags.slice(0, 155).trim()}...`;
}

function formatJobTypeLabel(jobType: string): string {
  return jobType
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export const JobCard = ({ job, isSaved, onToggleSave }: JobCardProps) => {
  const initial = job.companyName.charAt(0).toUpperCase() || 'J';
  const excerpt = getPlainExcerpt(job.descriptionHtml);

  return (
    <article className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-500/60 hover:shadow-sm transition-all space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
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
              <Link
                to={`/jobs/${job.id}`}
                className="font-bold text-base text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {job.title}
              </Link>
              <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                {job.category}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
              {job.companyName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(job)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition-colors cursor-pointer ${
            isSaved
              ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/70 hover:bg-red-100 dark:hover:bg-red-900/60'
              : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700'
          }`}
        >
          {isSaved ? 'Видалити зі збереженого' : 'Зберегти'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-gray-700 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            {formatJobTypeLabel(job.jobType)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-gray-400 dark:bg-slate-500" />
            {job.location}
          </span>
        </div>

        <span>{formatJobDate(job.publishedAt)}</span>
      </div>

      <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
        {excerpt}
      </p>

      <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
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

        <div className="flex items-center gap-2">
          <Link
            to={`/jobs/${job.id}`}
            className="px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Детальніше та відгук
          </Link>
        </div>
      </div>
    </article>
  );
};
