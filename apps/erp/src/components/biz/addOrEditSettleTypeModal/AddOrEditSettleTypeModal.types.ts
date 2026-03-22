import type { FinanceSettleTypeConfigPageQueryDTO } from '@slt/services';

export type AddOrEditSettleTypeModalProps = {
  type: 'add' | 'edit' | 'copy';
  record?: FinanceSettleTypeConfigPageQueryDTO;
  reload?: () => void;
  trigger?: (onClick: () => void) => React.ReactNode;
};

export type AddOrEditSettleTypeFormValues = {
  settleConfigName: string;
  settleConfigNo: string;
};
