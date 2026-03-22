import type { CommonRecord } from '@slt/base-utils';
import type { MerchantType } from '@slt/utils';

export type BatchModifyModalProps = {
  type: 'sales' | 'distributorLevel';
  merchantType: MerchantType;
  tableRef: React.RefObject<CommonRecord> | undefined;
};
