import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { householdApi } from '../api';

export function useHousehold() {
  return useQuery({
    queryKey: ['household'],
    queryFn: householdApi.get,
  });
}

export function useCreateHousehold() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: householdApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['household'] }),
  });
}

export function useInviteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, role }: { email: string; role: 'ADMIN' | 'MEMBER' }) =>
      householdApi.invite(email, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['household'] }),
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: householdApi.removeMember,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['household'] }),
  });
}
