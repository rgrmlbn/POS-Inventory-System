import { useQuery } from "@tanstack/react-query";
import { PermissionService } from "../../services/PermissionService";

export function useUserPermissionQuery() {
  const query = useQuery({
    queryKey: ["myPermissions"],
    queryFn: () => PermissionService.getMyPermissions(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  return {
    permissions: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
  };
}
