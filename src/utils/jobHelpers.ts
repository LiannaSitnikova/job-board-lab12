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
    return copy.sort((a, b) => a.title.localeCompare(b.title, 'en'));
  }
  if (sortBy === 'company-asc') {
    return copy.sort((a, b) => a.companyName.localeCompare(b.companyName, 'en'));
  }
  return copy.sort((a, b) => {
    const timeA = Date.parse(a.publishedAt);
    const timeB = Date.parse(b.publishedAt);
    if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
      return timeB - timeA;
    }
    return b.id - a.id;
  });
}

export function getStatusLabel(status: ApplicationStatus): string {
  if (status === 'applied') return 'Подано';
  if (status === 'interview') return 'Співбесіда';
  if (status === 'offer') return 'Оффер';
  if (status === 'rejected') return 'Відмова';
  return 'Збережено';
}