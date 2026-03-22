import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { basicQueryDefaultAccount } from '@slt/services';
import { AddOrEditAccountModal } from '../../addOrEditAccountModal/AddOrEditAccountModal';
import { useAccountTypeOptions } from '@/hooks/data/useAccountTypeOptions';

/**
 * 公共账户选择组件
 * @author 安仁
 */
export const AccountSelect = (
  props: Omit<ApiSelectProps, 'request'> & {
    request?: ApiSelectProps['request'];
  },
) => {
  const { hasAuth } = useAuthProps({ authId: '109' });
  const { data: accountTypeOptions } = useAccountTypeOptions();
  return (
    <ApiSelect
      request={basicQueryDefaultAccount}
      {...props}
      extraNode={
        hasAuth ? (
          <AddOrEditAccountModal
            type="add"
            accountTypeOptions={accountTypeOptions}
            trigger={(onClick) => (
              <Typography.Link onClick={onClick}>新增账户</Typography.Link>
            )}
          />
        ) : undefined
      }
    />
  );
};
