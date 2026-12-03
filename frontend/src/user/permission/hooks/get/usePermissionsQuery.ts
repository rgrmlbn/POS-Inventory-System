import { useQuery } from "@tanstack/react-query";
import { PermissionService } from "../../services/PermissionService";

export function usePermissionsQuery(enabled = true) {
  const query = useQuery({
    queryKey: ["permissions"],
    queryFn: () => PermissionService.getAllPermissions(),
    enabled,
  });

  return {
    permissions: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
  };
}
