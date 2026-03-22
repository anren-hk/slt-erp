import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { AddOrEditAccountModal } from '../../addOrEditAccountModal/AddOrEditAccountModal';
import { useAccountTypeOptions } from '@/hooks/data/useAccountTypeOptions';

/**
 * 公共结算方式选择组件
 * @author situ
 */
export const BankAccountSelect = (props: ApiSelectProps) => {
  const { hasAuth } = useAuthProps({ authId: '109' });
  const { data: accountTypeOptions } = useAccountTypeOptions();
  return (
    <ApiSelect
      {...props}
      extraNode={
        hasAuth ? (
          <AddOrEditAccountModal
            trigger={(onClick) => (
              <Typography.Link onClick={onClick}>新增账户</Typography.Link>
            )}
            type="add"
            accountTypeOptions={accountTypeOptions}
          />
        ) : undefined
      }
    />
  );
};
