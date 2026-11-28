import type { ApplicationStatus, Job, JobSortBy } from '../types/job';

export function formatJobDate(dateString: string): string {
  const timestamp = Date.parse(dateString);
  if (Number.isNaN(timestamp)) {
    return dateString;
  }
  return new Date(timestamp).toLocaleDateString('uk-UA');
}

export function sortJobsList(jobs: Job[], sortBy: JobSortBy): Job[] {
  const copy = [...jobs];
  if (sortBy === 'title-asc') {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  if (sortBy === 'company-asc') {
    return copy.sort((a, b) => a.companyName.localeCompare(b.companyName));
  }
  return copy.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getStatusLabel(status: ApplicationStatus): string {
  if (status === 'applied') return 'Подано';
  if (status === 'interview') return 'Співбесіда';
  if (status === 'offer') return 'Оффер';
  if (status === 'rejected') return 'Відмова';
  return 'Збережено';
}