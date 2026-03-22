import type { YTRequest } from '@slt/net';
import type {
  PurchaseOrderPageQueryDTO,
  PurchaseOrderBillDetailDTO,
  PurchaseOrderBillSaveDTO,
  StockPurchaseBillQueryHistoryPurchasePriceVO,
} from './purchaseOrder.interface';
import type { CheckResultParams } from './purchase.interface';
import type { BillBusinessType } from 'packages/utils/src';

/** 采购订单分页查询 */
export const billPurchaseOrderPageQuery = (
  data?: PurchaseOrderPageQueryDTO,
): YTRequest<PurchaseOrderBillDetailDTO> => {
  return {
    url: '/stock/purchase/bill/page/query',
    data,
  };
};

/** 采购订单详情查询 */
export const billQueryPurchaseOrderBillDetail = (data: {
  id: string;
}): YTRequest<PurchaseOrderBillDetailDTO> => {
  return {
    url: '/stock/purchase/bill/query',
    data,
  };
};

/** 采购订单新增 */
export const billAddPurchaseOrderBill = (
  data: PurchaseOrderBillSaveDTO,
): YTRequest<string> => {
  return {
    url: '/stock/purchase/bill/create',
    data,
  };
};

/** 采购订单编辑 */
export const billEditPurchaseOrderBill = (
  data: PurchaseOrderBillSaveDTO,
): YTRequest<void> => {
  return {
    url: '/stock/purchase/bill/update',
    data,
  };
};

/** 采购订单删除 */
export const billDeletePurchaseOrderBill = (data: {
  id: string;
}): YTRequest<void> => {
  return {
    url: '/stock/purchase/bill/delete',
    data,
  };
};

/** 采购订单批量删除 */
export const billBatchDeletePurchaseOrderBill = (data: {
  ids: string;
}): YTRequest<void> => {
  return {
    url: '/stock/purchase/bill/batch/delete',
    data,
  };
};

/** 采购订单新增/编辑前校验 */
export const billCheckAddOrEditPurchaseOrderBill = (
  data: PurchaseOrderBillSaveDTO,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/purchase/bill/check/create/or/update',
    data,
  };
};

/** 采购订单编辑/删除前校验 */
export const billCheckCanEditOrDeletePurchaseOrderBill = (data: {
  id: string;
}): YTRequest<void> => {
  return {
    url: '/stock/purchase/bill/check/update/or/delete',
    data,
  };
};

/** 采购订单推送到云仓 */
export const billPushPurchaseOrderToWms = (data: {
  id: string;
}): YTRequest<void> => {
  return {
    url: '/stock/purchase-order/push-to-wms',
    data,
  };
};

/** 采购订单商品明细查询 */
export const billQueryPurchaseOrderGoodsDetailList = (data: {
  billId: string;
  page: number;
  pageSize: number;
}): YTRequest<PurchaseOrderBillDetailDTO> => {
  return {
    url: '/stock/purchase-order/goods-detail/list',
    data,
  };
};

/** 采购历史价格处理方案 */
export const stockPurchaseBillQueryHistoryPurchasePrice = (data?: {
  skuId: string;
  supplierId?: string;
}): YTRequest<StockPurchaseBillQueryHistoryPurchasePriceVO> => {
  return {
    url: '/stock/purchase/bill/query/history/purchase/price',
    data,
  };
};

/**采购类单据批量修改备注 */
export const purchaseOrStockBillBatchUpdateRemark = (data?: {
  billType: BillBusinessType;
  billIdList: string[];
  append?: boolean;
  remark?: string;
}): YTRequest<string> => {
  return {
    url: '/stock/batch/update/remark',
    data,
  };
};
