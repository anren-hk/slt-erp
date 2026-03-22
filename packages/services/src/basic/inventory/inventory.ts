/**处理库存有关接口 */
import type { YTRequest } from '@slt/net';
import type {
  InventoryInfoQuerySkuCostAmountParams,
  SkuCostAmountVO,
} from './inventory.interface';

export const inventoryInfoQuerySkuCostAmount = (
  data?: InventoryInfoQuerySkuCostAmountParams,
): YTRequest<SkuCostAmountVO[]> => {
  return {
    url: '/stock/inventory/info/query/sku/cost/amount',
    data,
  };
};

export const inventoryInfoQuerySkuWarehouseCostAmount = (
  data?: InventoryInfoQuerySkuCostAmountParams,
): YTRequest<SkuCostAmountVO[]> => {
  return {
    url: '/stock/inventory/info/query/sku/warehouse/cost/amount',
    data,
  };
};

/** 销售出库单还款到期时间 */
export const stockSaleBillPageQuery = (data?: {
  idList: string[];
  settlementTime?: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/sale/bill/batch/change/sale/outbound/settle/time',
    data,
  };
};

/** 其它收入单还款到期时间 */
export const stockExpenseAndOtherIncomeBillList = (data?: {
  idList: string[];
  settlementTime?: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/expense/and/other/income/bill/batch/change/other/incoming/order/settle/time',
    data,
  };
};
