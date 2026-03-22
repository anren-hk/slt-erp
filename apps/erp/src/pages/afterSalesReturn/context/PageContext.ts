import type { Ref } from 'react';
import type { FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, TableSelectedData } from '@slt/biz-ui';
import type { MallOrderListPageResult } from '@slt/services';
import { createCtx } from '@slt/utils';

export interface AfterSalesReturnContext {
  form: FormInstance;

  /**查询 */
  handleQuery: (resetPage?: boolean) => void;
  /**重置 */
  handleReset: () => void;
  /**物流公司 */
  logisticsListData: CommonRecord[];

  logisticsListFormReload: () => void;
  /**登记人 */
  userListData: CommonRecord[];
  /**删除 */
  deleteMutate: unknown;
}

const [useAfterSalesReturnContext, AfterSalesReturnContextProvider] =
  createCtx<AfterSalesReturnContext>();

export { useAfterSalesReturnContext, AfterSalesReturnContextProvider };
