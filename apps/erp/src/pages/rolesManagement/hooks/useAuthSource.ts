import { useQuery } from '@slt/net-query';
import { roleListResource } from '@slt/services';

/**
 * 根据左侧选择的角色 查询角色功能权限
 */
export const useAuthSource = (id) => {
  const { data, isLoading, reload } = useQuery(roleListResource({ id }), {
    queryOptions: {
      enabled: !!id,
    },
  });

  return {
    authSource: data,
    authSourceReload: reload,
  };
};
