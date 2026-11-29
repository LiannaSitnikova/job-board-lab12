import { useQuery } from '@tanstack/react-query';
import { jobRepository, type GetJobsParams } from '../repositories/jobRepository';

export function useJobs(params: Omit<GetJobsParams, 'signal'> = {}) {
  const search = params.search ?? '';
  const category = params.category ?? 'all';
  const jobTypes = params.jobTypes ?? [];
  const minSalary = params.minSalary ?? null;
  const maxSalary = params.maxSalary ?? null;
  const sortBy = params.sortBy ?? 'newest';
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 6;

  return useQuery({
    queryKey: [
      'jobs',
      { search, category, jobTypes, minSalary, maxSalary, sortBy, page, pageSize },
    ],
    queryFn: ({ signal }) =>
      jobRepository.getJobs({
        search,
        category,
        jobTypes,
        minSalary,
        maxSalary,
        sortBy,
        page,
        pageSize,
        signal,
      }),
  });
}

export function useJobDetails(jobId: number | null) {
  return useQuery({
    queryKey: ['job', jobId],
    queryFn: ({ signal }) => jobRepository.getJobById(jobId as number, signal),
    enabled: Boolean(jobId && jobId > 0),
  });
}

export function useRelatedJobs(category: string, excludeJobId: number | null) {
  return useQuery({
    queryKey: ['related-jobs', category, excludeJobId],
    queryFn: ({ signal }) =>
      jobRepository.getRelatedJobs(category, excludeJobId as number, 3, signal),
    enabled: Boolean(category && excludeJobId && excludeJobId > 0),
  });
}