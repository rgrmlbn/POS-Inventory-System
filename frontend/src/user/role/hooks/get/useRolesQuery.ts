import { useQuery } from "@tanstack/react-query";
import { RoleService } from "../../services/RoleService";

export function useRolesQuery() {
  const query = useQuery({
    queryKey: ["roles", "all"],
    queryFn: () => RoleService.getAllRoles(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    roles: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
  };
}
