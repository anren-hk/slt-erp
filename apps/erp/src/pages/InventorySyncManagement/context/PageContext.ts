import type { RefObject } from 'react';
import type { FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, TableSelectedData } from '@slt/biz-ui';
import type { OmsSaleOrderEnumsDTO, SaleOrderPageDTO } from '@slt/services';
import { createCtx } from '@slt/utils';

export interface OrderContext {
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  form: FormInstance;
  /**查询条件 */
  queryParams: CommonRecord;
  /**当前点击选中行数据 */
  selectedRow: SaleOrderPageDTO | null;
  /**订单各种状态枚举 */
  orderEnums: OmsSaleOrderEnumsDTO;
  /**刷新 */
  onReload: () => void;
  /**获取当前勾选行数据 */
  getCheckedRows: (isSingle?: boolean) => TableSelectedData<SaleOrderPageDTO>;
}

const [useOrderContext, OrderContextProvider] = createCtx<OrderContext>();

export { useOrderContext, OrderContextProvider };
