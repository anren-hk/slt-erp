import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { tmsUserLogisticsSelectList } from '@slt/services';
import { AddLogistics } from '../../addLogistics/AddLogistics';

/**
 * 公共物流选择组件
 * @author situ
 */
export const LogisticsCompanySelect = (
  props: Omit<ApiSelectProps, 'request'> & {
    request?: ApiSelectProps['request'];
  },
) => {
  const { hasAuth } = useAuthProps({ authId: '179' });
  return (
    <ApiSelect
      request={tmsUserLogisticsSelectList}
      {...props}
      extraNode={
        hasAuth ? (
          <AddLogistics
            addTrigger={(onClick) => (
              <Typography.Link onClick={onClick}>新增物流公司</Typography.Link>
            )}
            onReload={() => {}}
          />
        ) : undefined
      }
    />
  );
};
