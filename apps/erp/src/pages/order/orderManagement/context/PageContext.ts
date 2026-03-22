import type { MutableRefObject, RefObject } from 'react';
import type { FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, TableSelectedData } from '@slt/biz-ui';
import type {
  OmsSaleOrderEnumsDTO,
  SaleOrderExceptionCountDTO,
  SaleOrderPageDTO,
  SaleOrderStatusCountDTO,
} from '@slt/services';
import { createCtx } from '@slt/utils';
import type { QueryFormValues } from '../types';

export interface OrderContext {
  tableRef: RefObject<BizTableRef<SaleOrderPageDTO>>;
  form: FormInstance<QueryFormValues>;
  /**查询条件 */
  queryParams: CommonRecord;
  /**当前点击选中行数据 */
  selectedRow?: SaleOrderPageDTO;
  /**订单各种状态枚举 */
  orderEnums: OmsSaleOrderEnumsDTO;
  /***异常状态类目的数据统计 */
  exceptionCountStatus: SaleOrderExceptionCountDTO[];
  /***订单状态数据统计 */
  orderStatusCount: SaleOrderStatusCountDTO[];
  /**刷新 */
  onReload: () => void;
  /**获取当前勾选行数据 */
  getCheckedRows: (
    isSingle?: boolean,
  ) => TableSelectedData<SaleOrderPageDTO> | undefined;
}

const [useOrderContext, OrderContextProvider] = createCtx<OrderContext>();

export { useOrderContext, OrderContextProvider };
