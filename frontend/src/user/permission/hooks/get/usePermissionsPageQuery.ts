import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PermissionService } from "../../services/PermissionService";

export function usePermissionsPageQuery(
  permissionName: string,
  page: number,
  size: number,
) {
  const query = useQuery({
    queryKey: ["permissions", permissionName, page, size],
    queryFn: () =>
      PermissionService.getAllPermissionsByPermissionName(
        permissionName,
        page,
        size,
      ),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    permissions: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isFetching,
    switching: query.isPlaceholderData, // add this
    error: query.error,
  };
}
