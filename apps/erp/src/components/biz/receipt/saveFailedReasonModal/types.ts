import type { CheckResultParams } from '@slt/services';
import type { NewResultGoodsDTO } from '../types';
import type { ReactNode } from 'react';
import type { ModalProps } from '@slt/base-ui';

export type SaveFailedReasonModalRef = {
  showModal: (
    params: CheckResultParams,
    errorTitle?: string,
    modalTitleName?: string,
    modalSize?: ModalProps['size'],
  ) => void;
};

export type SaveFailedReasonModalProps = {
  defaultShowTips?: boolean;
  /**手工修改单据编号 */
  onEditReceiptNo?: () => void;
  /**生成新的单据编号 */
  onCreateReceiptNo?: () => Promise<void>;
  /**继续保存 */
  onSaveContinue?: (list?: Partial<NewResultGoodsDTO>[]) => void;
  trigger?: (
    showModal: (
      params: CheckResultParams,
      tips?: string,
      modalTitleName?: string,
    ) => void,
  ) => ReactNode;
};
