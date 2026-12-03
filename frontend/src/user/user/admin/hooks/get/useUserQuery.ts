import { useQuery } from "@tanstack/react-query";
import { UserAdminService } from "../../services/UserAdminService";

export function useUserQuery(id: number) {
  const query = useQuery({
    queryKey: ["user", id],
    queryFn: () => UserAdminService.getUserById(id),
    enabled: Number.isInteger(id) && id > 0,
  });

  return {
    user: query.data,
    loading: query.isLoading,
    error: query.error,
  };
}
