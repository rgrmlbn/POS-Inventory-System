import { useQuery } from "@tanstack/react-query";
import { UserAdminService } from "../../services/UserAdminService";

export function useUserQuery(id: number) {
  const query = useQuery({
    queryKey: ["user", id],
    queryFn: () => UserAdminService.getUserById(id),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    user: query.data,
    loading: query.isLoading,
    error: query.error,
  };
}
