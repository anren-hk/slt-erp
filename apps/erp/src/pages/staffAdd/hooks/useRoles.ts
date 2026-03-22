import { useQuery } from '@slt/net-query';
import { roleListAll } from '@slt/services';

export const useRoles = () => {
  const { data = [], isLoading, reload } = useQuery(roleListAll());

  return {
    roles: data,
    rolesFetching: isLoading,
    reloadRoles: reload,
  };
};
