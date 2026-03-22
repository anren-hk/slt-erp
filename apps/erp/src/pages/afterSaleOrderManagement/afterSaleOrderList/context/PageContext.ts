import type { RefObject } from 'react';
import type { FormInstance, TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, TableSelectedData } from '@slt/biz-ui';
import type {
  OmsSaleOrderEnumsDTO,
  AfterSaleOrderDetailDTO,
} from '@slt/services';
import { createCtx } from '@slt/utils';
import type { IQueryFormValuesType } from '../types';
export interface OrderContext {
  tableRef: RefObject<BizTableRef<AfterSaleOrderDetailDTO>>;
  form: FormInstance<IQueryFormValuesType>;
  /**查询条件 */
  queryParams: CommonRecord;
  /**当前点击选中行数据 */
  selectedRow: AfterSaleOrderDetailDTO | null;
  /**订单各种状态枚举 */
  orderEnums: OmsSaleOrderEnumsDTO;
  /**刷新 */
  onReload: () => void;
  /**获取当前勾选行数据 */
  getCheckedRows: (
    isSingle?: boolean,
  ) => TableSelectedData<AfterSaleOrderDetailDTO>;
  /** 商品明细列数据 */
  exportDetailColumns: TableColumnType<any>[];
  setExportDetailColumns: React.Dispatch<
    React.SetStateAction<TableColumnType<any>[]>
  >;
}

const [useOrderContext, OrderContextProvider] = createCtx<OrderContext>();

export { useOrderContext, OrderContextProvider };
