import type { Ref } from 'react';
import type { FormInstance } from '@slt/base-ui';
import type { BizTableRef, TableSelectedData } from '@slt/biz-ui';
import type { MallOrderListPageResult } from '@slt/services';
import { createCtx } from '@slt/utils';
import type { QueryFormValues } from '../types';

export interface OriginalOrderContext {
  tableRef: Ref<BizTableRef<MallOrderListPageResult>>;
  form: FormInstance<QueryFormValues>;
  /**当前点击选中行数据 */
  selectedRow?: MallOrderListPageResult;
  /**刷新 */
  onReload: () => void;
  /**获取当前勾选行数据 */
  getCheckedRows: () => TableSelectedData<MallOrderListPageResult> | undefined;
}

const [useOriginalOrderContext, OriginalOrderContextProvider] =
  createCtx<OriginalOrderContext>();

export { useOriginalOrderContext, OriginalOrderContextProvider };
