import { useQuery } from '@tanstack/react-query';
import { homeApi } from '../api';

export function useHome() {
  return useQuery({
    queryKey: ['home'],
    queryFn: homeApi.getSummary,
  });
}
