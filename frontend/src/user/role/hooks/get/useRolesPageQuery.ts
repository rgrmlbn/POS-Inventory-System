import { RoleService } from "../../services/RoleService";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useRolesPageQuery(
  roleName: string,
  page: number,
  size: number,
) {
  const query = useQuery({
    queryKey: ["roles", roleName, page, size],
    queryFn: () => RoleService.getAllRolesByRoleName(roleName, page, size),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    roles: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isFetching,
    switching: query.isPlaceholderData, // add this
    error: query.error,
  };
}
