import { RoleService } from "../../services/RoleService";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useRolesPageQuery(
  roleName: string,
  page: number,
  size: number,
) {
  const query = useQuery({
    queryKey: ["roles", "page", { roleName, page, size }],
    queryFn: () => RoleService.getAllRolesByRoleName(roleName, page, size),
    placeholderData: keepPreviousData,
  });

  return {
    roles: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isLoading,
    fetching: query.isFetching,
    error: query.error,
  };
}
