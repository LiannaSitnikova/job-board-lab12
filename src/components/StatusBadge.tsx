import type { ApplicationStatus } from '../types/job';
import { getStatusLabel } from '../utils/jobHelpers';

interface StatusBadgeProps {
  status: ApplicationStatus;
}

const statusClasses: Record<ApplicationStatus, string> = {
  saved: 'bg-gray-100 text-gray-700 border-gray-300',
  applied: 'bg-blue-50 text-blue-700 border-blue-200',
  interview: 'bg-amber-50 text-amber-700 border-amber-200',
  offer: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${statusClasses[status]}`}
    >
      {getStatusLabel(status)}
    </span>
  );
};