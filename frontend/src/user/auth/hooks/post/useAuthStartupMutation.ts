import { useMutation } from "@tanstack/react-query";
import { AuthService } from "../../services/AuthService";

export function useAuthStartupMutation() {
  const mutation = useMutation({
    mutationFn: () => AuthService.initializeSession(),
  });

  return {
    initializeSession: mutation.mutate,
    loading: mutation.isIdle || mutation.isPending,
    error: mutation.error,
  };
}
