import type { RowSelectionType } from '@slt/base-ui';
import type { DistributorMerchantListDTO } from '@slt/services';
import type { ReactElement } from 'react';

export type AddDistributorModalProps = {
  /** 弹窗标题 */
  title: string;
  tableId: string;
  selectionType: RowSelectionType;
  trigger: (onClick: () => void) => ReactElement;
  /** 处理回显数据 */
  echoData?: () =>
    | Promise<Array<DistributorMerchantListDTO>>
    | Array<DistributorMerchantListDTO>;
  onCancel?: () => void;
  /** 选择完成 */
  onOk: (newVal: Array<DistributorMerchantListDTO>) => void | Promise<void>;
};
