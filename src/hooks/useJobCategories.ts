import { useQuery } from '@tanstack/react-query';
import { jobRepository } from '../repositories/jobRepository';

export function useJobCategories() {
  return useQuery({
    queryKey: ['job-categories'],
    queryFn: ({ signal }) => jobRepository.getCategories(signal),
  });
}