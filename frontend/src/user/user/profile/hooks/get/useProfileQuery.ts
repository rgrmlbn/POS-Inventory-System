import { useQuery } from "@tanstack/react-query";
import { UserProfileService } from "../../services/UserProfileService";

export function useProfileQuery() {
  const query = useQuery({
    queryKey: ["profile"],
    queryFn: () => UserProfileService.getMe(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    profile: query.data,
    loading: query.isLoading,
    error: query.error,
  };
}
