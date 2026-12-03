import { useQuery } from "@tanstack/react-query";
import { RoleService } from "../../services/RoleService";

export function useRolesQuery() {
  const query = useQuery({
    queryKey: ["roles"],
    queryFn: () => RoleService.getAllRoles(),
  });

  return {
    roles: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
  };
}
