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

function parseSalaryRangeInK(salaryStr: string): { min: number | null; max: number | null } {
  if (!salaryStr || salaryStr === 'Не вказано') {
    return { min: null, max: null };
  }
  const normalized = salaryStr.toLowerCase().replace(/,/g, '');
  const matches = Array.from(normalized.matchAll(/(\d+(?:\.\d+)?)\s*(k)?/g));
  const values: number[] = [];

  for (const match of matches) {
    const rawNum = Number(match[1]);
    if (Number.isNaN(rawNum) || rawNum <= 0) continue;
    const hasK = Boolean(match[2]);
    let inThousands: number;

    if (hasK) {
      inThousands = rawNum;
    } else if (rawNum >= 1000) {
      inThousands = rawNum / 1000;
    } else if (rawNum < 250 && normalized.includes('hour')) {
      inThousands = (rawNum * 160 * 12) / 1000;
    } else {
      inThousands = rawNum;
    }

    values.push(inThousands);
  }

  if (values.length === 0) {
    return { min: null, max: null };
  }

  return {
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

function toJob(dto: ApiRemotiveJob): Job {
  return {
    id: dto.id,
    title: dto.title.trim(),
    companyName: dto.company_name.trim() || 'Невідома компанія',
    companyLogo: dto.company_logo || null,
    category: dto.category.trim() || 'General',
    jobType: dto.job_type?.trim() || 'full_time',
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
  jobTypes?: string[];
  minSalary?: number | null;
  maxSalary?: number | null;
  sortBy?: JobSortBy;
  page?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

export const jobRepository = {
  async getJobs(params: GetJobsParams = {}): Promise<PaginatedJobsResult> {
    const search = (params.search ?? '').trim().toLowerCase();
    const category = params.category ?? 'all';
    const jobTypes = params.jobTypes ?? [];
    const minSalary = params.minSalary ?? null;
    const maxSalary = params.maxSalary ?? null;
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

      const matchesType =
        jobTypes.length === 0 ||
        jobTypes.some((t) => job.jobType.toLowerCase() === t.toLowerCase());

      const matchesSearch =
        !search ||
        job.title.toLowerCase().includes(search) ||
        job.companyName.toLowerCase().includes(search) ||
        job.category.toLowerCase().includes(search) ||
        job.location.toLowerCase().includes(search) ||
        job.tags.some((tag) => tag.toLowerCase().includes(search));

      let matchesSalary = true;
      if (minSalary !== null || maxSalary !== null) {
        const range = parseSalaryRangeInK(job.salary);
        if (range.min === null && range.max === null) {
          matchesSalary = false;
        } else {
          const jobMin = range.min ?? range.max ?? 0;
          const jobMax = range.max ?? range.min ?? 0;
          if (minSalary !== null && jobMax < minSalary) {
            matchesSalary = false;
          }
          if (maxSalary !== null && jobMin > maxSalary) {
            matchesSalary = false;
          }
        }
      }

      return matchesCategory && matchesType && matchesSearch && matchesSalary;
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