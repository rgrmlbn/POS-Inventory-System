import { useQuery } from "@tanstack/react-query";
import { RoleService } from "../../services/RoleService";

export function useRoleQuery(id: number) {
  const query = useQuery({
    queryKey: ["role", id],
    queryFn: () => RoleService.getRoleById(id),
    enabled: Number.isInteger(id) && id > 0,
  });

  return {
    role: query.data,
    loading: query.isLoading,
    error: query.error,
  };
}
