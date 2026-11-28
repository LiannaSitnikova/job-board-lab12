export interface ApiRemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  company_logo?: string | null;
  category: string;
  tags?: string[];
  job_type?: string;
  publication_date: string;
  candidate_required_location?: string;
  salary?: string;
  description: string;
}

export interface RemotiveJobsResponse {
  'job-count'?: number;
  jobs: ApiRemotiveJob[];
}

export interface Job {
  id: number;
  title: string;
  companyName: string;
  companyLogo: string | null;
  category: string;
  jobType: string;
  location: string;
  salary: string;
  publishedAt: string;
  descriptionHtml: string;
  applyUrl: string;
  tags: string[];
}

export interface JobCategoryItem {
  id: string;
  name: string;
  jobsCount: number;
}

export type JobSortBy = 'newest' | 'title-asc' | 'company-asc';

export type ApplicationStatus = 'saved' | 'applied' | 'interview' | 'offer'  | 'rejected';

export interface JobApplicationRecord {
  jobId: number;
  jobTitle: string;
  companyName: string;
  category: string;
  status: ApplicationStatus;
  note: string;
  updatedAt: string;
}

export interface PaginatedJobsResult {
  items: Job[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}