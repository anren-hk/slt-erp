import type React from 'react';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type { BatchOperationResultVO } from '@slt/services';
export interface ActionConditionIProps<T extends CommonRecord> {
  /** 是否为异步操作(异步操作不会返回操作的结果)
   * @default false
   */
  isAsync?: boolean;
  /***查询参数 */
  queryParams?: Record<string, any>;

  /***选中的table Key数据，与 tableRef二选一，如果都传递优先取tableRef */
  selectedRowKeys?: string[];

  /***请求 */
  request?: (data?: any) => YTRequest<BatchOperationResultVO>;
  /**触发jsx */

  trigger: React.ReactNode;
  /***弹窗标题 */
  title?: string;
  /**表格ref biztable的 */
  tableRef?: React.RefObject<BizTableRef<T>>;

  onReload?: (params?: any) => YTRequest<BatchOperationResultVO>;
}
