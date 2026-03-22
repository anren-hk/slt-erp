import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { AddOrEditSettleTypeModal } from '../../addOrEditSettleTypeModal/AddOrEditSettleTypeModal';

/**
 * 公共结算方式选择组件
 * @author situ
 */
export const SettlementMethodSelect = (props: ApiSelectProps) => {
  const { hasAuth } = useAuthProps({ authId: '116' });
  return (
    <ApiSelect
      {...props}
      extraNode={
        hasAuth ? (
          <AddOrEditSettleTypeModal
            trigger={(onClick) => (
              <Typography.Link onClick={onClick}>新增结算方式</Typography.Link>
            )}
            type="add"
          />
        ) : undefined
      }
    />
  );
};
