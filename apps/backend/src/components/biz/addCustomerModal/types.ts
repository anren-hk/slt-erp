import type {
  SelectionModalCommonProps,
  SelectionModalProps,
} from '@slt/biz-ui';
import type {
  BossCustomerManagePageParams,
  BossCustomerManagePageVO,
} from '@slt/services';
import type { ReactElement } from 'react';

export type AddCustomerModalProps = {
  trigger: (onClick: () => void) => ReactElement;
  echoData?: SelectionModalProps<
    BossCustomerManagePageVO,
    BossCustomerManagePageParams
  >['echoData'];
  onOk: SelectionModalCommonProps<BossCustomerManagePageVO>['onOk'];
};
