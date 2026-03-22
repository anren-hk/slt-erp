import type { Ref } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, TableSelectedData } from '@slt/biz-ui';
import type {
  BatchOperationResultVO,
  SaleOrderDeliveryPageDTO,
} from '@slt/services';
import { createCtx } from '@slt/utils';
import type { NetQueryDataType } from '@slt/net-query';

export interface PrintShipmentContext {
  tableRef: Ref<BizTableRef<SaleOrderDeliveryPageDTO>>;
  /**查询条件 */
  queryParams: CommonRecord;
  /**当前点击选中行数据 */
  selectedRow?: SaleOrderDeliveryPageDTO;

  /**刷新 */
  onReload: () => void;
  /**获取当前勾选行数据 */
  getCheckedRows: (
    isSingle?: boolean,
  ) => TableSelectedData<SaleOrderDeliveryPageDTO> | undefined;
  /**批量发货结果处理 */
  handleBatchDeliveryResult: (
    title: string,
    saleOrderIdList: string[],
    res: NetQueryDataType<BatchOperationResultVO>,
  ) => void;
  /**获取打单后是否直接发货配置 */
  getPrintedDeliveryConfig: () => boolean;
}

const [usePrintShipmentContext, PrintShipmentContextProvider] =
  createCtx<PrintShipmentContext>();

export { usePrintShipmentContext, PrintShipmentContextProvider };
