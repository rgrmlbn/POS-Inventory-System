import { useMutation } from "@tanstack/react-query";
import { AuthService } from "../../services/AuthService";
import type { LoginRequest } from "../../types/Auth";

export function useLoginMutation() {
  const mutation = useMutation({
    mutationFn: (request: LoginRequest) => AuthService.login(request),
    onSuccess: (response) => {
      AuthService.storeTokens(response);
    },
  });

  return {
    login: mutation.mutate,
    loggingIn: mutation.isPending,
    error: mutation.error,
  };
}
