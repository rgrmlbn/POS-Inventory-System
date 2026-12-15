import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { UserAdminService } from "../../services/UserAdminService";

export function useUsersPageQuery(name: string, page: number, size: number) {
  const query = useQuery({
    queryKey: ["users", name, page, size],
    queryFn: () => UserAdminService.getAllUsersByName(name, page, size),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    users: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isFetching,
    switching: query.isPlaceholderData,
    error: query.error,
  };
}
