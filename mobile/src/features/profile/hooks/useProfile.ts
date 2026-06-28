import { useMutation, useQueryClient } from '@tanstack/react-query';
import { profileApi } from '../api';
import { useAuthStore } from '../../../store';

export function useUpdateProfile() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: profileApi.update,
    onSuccess: (user) => {
      setUser(user);
      qc.invalidateQueries({ queryKey: ['household'] });
    },
  });
}
