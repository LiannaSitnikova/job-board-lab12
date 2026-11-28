import { httpClient } from '../api/httpClient';
import type { ApiRemotiveJob, Job, JobCategoryItem, JobSortBy, PaginatedJobsResult, RemotiveJobsResponse} from '../types/job';
import { sortJobsList } from '../utils/jobHelpers';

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
    const search = params.search ?? '';
    const category = params.category ?? 'all';
    const sortBy = params.sortBy ?? 'newest';
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 8;

    const query = new URLSearchParams();
    if (search.trim()) {
      query.set('search', search.trim());
    }
    if (category && category !== 'all') {
      query.set('category', category);
    }

    const qs = query.toString();
    const endpoint = qs ? `/remote-jobs?${qs}` : '/remote-jobs';

    const data = await httpClient<RemotiveJobsResponse>(endpoint, {
      method: 'GET',
      signal: params.signal,
    });

    const normalized = (data.jobs || []).map(toJob);
    const sorted = sortJobsList(normalized, sortBy);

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
      .sort((a, b) => b.jobsCount - a.jobsCount);
  },

  async getRelatedJobs(
    category: string,
    excludeJobId: number,
    limit = 3,
    signal?: AbortSignal
  ): Promise<Job[]> {
    const query = new URLSearchParams();
    if (category && category !== 'all') {
      query.set('category', category);
    }
    const qs = query.toString();
    const endpoint = qs ? `/remote-jobs?${qs}` : '/remote-jobs';

    const data = await httpClient<RemotiveJobsResponse>(endpoint, {
      method: 'GET',
      signal,
    });

    return (data.jobs || [])
      .filter((item) => item.id !== excludeJobId)
      .slice(0, limit)
      .map(toJob);
  },
};