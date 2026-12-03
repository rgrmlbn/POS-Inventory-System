import { useQuery } from "@tanstack/react-query";
import { UserProfileService } from "../../services/UserProfileService";

export function useProfileQuery() {
  const query = useQuery({
    queryKey: ["profile"],
    queryFn: () => UserProfileService.getMe(),
  });

  return {
    profile: query.data,
    loading: query.isLoading,
    error: query.error,
  };
}
