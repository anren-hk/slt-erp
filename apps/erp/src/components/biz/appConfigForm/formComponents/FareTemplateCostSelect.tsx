import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

/**
 * 公共运费成本模板选择组件
 * @author situ
 */
export const FareTemplateCostSelect = (
  props: Omit<ApiSelectProps, 'request'> & {
    request?: ApiSelectProps['request'];
  },
) => {
  const { hasAuth } = useAuthProps({ authId: '824' });
  const { openTab } = useOpenTab();

  return (
    <ApiSelect
      {...props}
      // TODO: situ 20250328 - 运费成本模板接口
      // request={}
      extraNode={
        hasAuth ? (
          <Typography.Link
            onClick={() => {
              openTab(routerMap.fareCostAdd.route);
            }}
          >
            新增运费成本模板
          </Typography.Link>
        ) : undefined
      }
    />
  );
};
