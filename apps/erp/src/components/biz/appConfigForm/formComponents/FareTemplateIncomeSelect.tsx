import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { fareTemplateSelectInputPlatformData } from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

/**
 * 公共运费收入模板选择组件
 * @author situ
 */
export const FareTemplateIncomeSelect = (
  props: Omit<ApiSelectProps, 'request'> & {
    request?: ApiSelectProps['request'];
  },
) => {
  const { hasAuth } = useAuthProps({ authId: '828' });
  const { openTab } = useOpenTab();

  return (
    <ApiSelect
      request={fareTemplateSelectInputPlatformData}
      {...props}
      extraNode={
        hasAuth ? (
          <Typography.Link
            onClick={() => {
              openTab(routerMap.fareTemplateAdd.route);
            }}
          >
            新增运费收入模板
          </Typography.Link>
        ) : undefined
      }
    />
  );
};
