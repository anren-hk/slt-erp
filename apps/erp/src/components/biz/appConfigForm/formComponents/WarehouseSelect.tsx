import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { basicWarehouseSelectInputMore } from '@slt/services';

/**
 * 公共仓库选择组件
 * @author situ
 */
export const WarehouseSelect = (
  props: Omit<ApiSelectProps, 'request'> & {
    request?: ApiSelectProps['request'];
  },
) => {
  const { openTab } = useOpenTab();
  const { hasAuth } = useAuthProps({ authId: '142' });
  return (
    <ApiSelect
      request={basicWarehouseSelectInputMore}
      {...props}
      extraNode={
        hasAuth ? (
          <Typography.Link
            onClick={() => openTab(routerMap.warehouseAdd.route)}
          >
            新增仓库
          </Typography.Link>
        ) : undefined
      }
    />
  );
};
