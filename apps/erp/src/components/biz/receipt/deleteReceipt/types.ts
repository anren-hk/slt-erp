import type { RefObject } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import type { YTRequest } from '@slt/net';
import type { CheckResultParams } from '@slt/services';
import type { AuthId } from '@slt/base-ui';
import type { BillTypeEnum } from '@slt/utils';

export type DeleteReceiptProps<T extends CommonRecord> = {
  authId?: AuthId;
  /**单据类型 */
  receiptType: BillTypeEnum;
  /**单据id */
  id: string;
  tableRef: RefObject<BizTableRef<T>>;
  /**删除前校验的参数 */
  beforeCheckRequestParams?: CommonRecord;
  /**删除前校验接口 */
  beforeCheckRequest: (data: {
    id: string;
    checkType: number;
  }) => YTRequest<CheckResultParams>;
  /**删除接口 */
  deleteRequest: (data: {
    id: string;
  }) => YTRequest<boolean | { taskId?: string }>;
  /** 删除成功回调 */
  onSuccess?: (successData?: boolean | { taskId?: string }) => void;
};
