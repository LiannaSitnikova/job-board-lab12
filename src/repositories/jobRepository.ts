import { httpClient } from '../api/httpClient';
import { sortJobsList } from '../utils/jobHelpers';
import type {
  ApiRemotiveJob,
  Job,
  JobCategoryItem,
  JobSortBy,
  PaginatedJobsResult,
  RemotiveJobsResponse,
} from '../types/job';

function cleanHtml(html: string): string {
  if (html && html.trim().length > 0) {
    return html;
  }
  return '<p>Опис вакансії відсутній.</p>';
}

function toJob(dto: ApiRemotiveJob): Job {
  return {
    id: dto.id,
    title: dto.title.trim(),
    companyName: dto.company_name.trim() || 'Невідома компанія',
    companyLogo: dto.company_logo || null,
    category: dto.category.trim() || 'General',
    jobType: dto.job_type?.trim() || 'Full-time',
    location: dto.candidate_required_location?.trim() || 'Remote',
    salary: dto.salary?.trim() || 'Не вказано',
    publishedAt: dto.publication_date,
    descriptionHtml: cleanHtml(dto.description),
    applyUrl: dto.url,
    tags: Array.isArray(dto.tags) ? dto.tags.slice(0, 6) : [],
  };
}

export interface GetJobsParams {
  search?: string;
  category?: string;
  sortBy?: JobSortBy;
  page?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

export const jobRepository = {
  async getJobs(params: GetJobsParams = {}): Promise<PaginatedJobsResult> {
    const search = (params.search ?? '').trim().toLowerCase();
    const category = params.category ?? 'all';
    const sortBy = params.sortBy ?? 'newest';
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 6;

    const data = await httpClient<RemotiveJobsResponse>('/remote-jobs', {
      method: 'GET',
      signal: params.signal,
    });

    const normalized = (data.jobs || []).map(toJob);

    const filtered = normalized.filter((job) => {
      const matchesCategory =
        category === 'all' ||
        job.category.toLowerCase() === category.toLowerCase();

      const matchesSearch =
        !search ||
        job.title.toLowerCase().includes(search) ||
        job.companyName.toLowerCase().includes(search) ||
        job.category.toLowerCase().includes(search) ||
        job.tags.some((tag) => tag.toLowerCase().includes(search));

      return matchesCategory && matchesSearch;
    });

    const sorted = sortJobsList(filtered, sortBy);

    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(Math.max(1, page), totalPages);
    const start = (currentPage - 1) * pageSize;

    return {
      items: sorted.slice(start, start + pageSize),
      total,
      page: currentPage,
      pageSize,
      totalPages,
    };
  },

  async getJobById(jobId: number, signal?: AbortSignal): Promise<Job | null> {
    const data = await httpClient<RemotiveJobsResponse>('/remote-jobs', {
      method: 'GET',
      signal,
    });

    const item = (data.jobs || []).find((job) => job.id === jobId);
    return item ? toJob(item) : null;
  },

  async getCategories(signal?: AbortSignal): Promise<JobCategoryItem[]> {
    const data = await httpClient<RemotiveJobsResponse>('/remote-jobs', {
      method: 'GET',
      signal,
    });

    const map = new Map<string, number>();
    for (const raw of data.jobs || []) {
      const cat = raw.category?.trim() || 'General';
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }

    return Array.from(map.entries())
      .map(([name, jobsCount]) => ({
        id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name,
        jobsCount,
      }))
      .sort((a, b) => {
        if (b.jobsCount !== a.jobsCount) {
          return b.jobsCount - a.jobsCount;
        }
        return a.name.localeCompare(b.name, 'en');
      });
  },

  async getRelatedJobs(
    category: string,
    excludeJobId: number,
    limit = 3,
    signal?: AbortSignal
  ): Promise<Job[]> {
    const data = await httpClient<RemotiveJobsResponse>('/remote-jobs', {
      method: 'GET',
      signal,
    });

    return (data.jobs || [])
      .map(toJob)
      .filter(
        (job) =>
          job.id !== excludeJobId &&
          (!category ||
            category === 'all' ||
            job.category.toLowerCase() === category.toLowerCase())
      )
      .slice(0, limit);
  },
};