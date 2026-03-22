import type { YTRequest } from '@slt/net';
import type {
  AddPurchaseBillParams,
  BillPurchasePageQueryDTO,
  BillPurchaseTotalDataParams,
  BillPurchaseTotalDataResponse,
  CheckResultParams,
  BillQueryPurchaseBillDetailDTO,
  BillPurchasePageQueryParams,
  BillQueryPurchaseGoodsDetailDTO,
} from './purchase.interface';
import type { CommonRecord } from '@slt/base-utils';
import type { BillTypeEnum } from '@slt/utils';

// 采购入库，采购退货单共用接口

/**采购单列表 */
export const billPurchasePageQuery = (
  data?: BillPurchasePageQueryParams,
): YTRequest<BillPurchasePageQueryDTO> => {
  return {
    url: '/stock/purchase/bill/page/query',
    data,
  };
};

/**采购单列表，数据合计 */
export const billPurchaseTotalData = (
  data?: CommonRecord,
): YTRequest<BillPurchasePageQueryDTO> => {
  return {
    url: '/stock/purchase/bill/total/data',
    data,
  };
};

/**采购单，数据合计 */
export const billPurchaseBillTotalDataService = (
  data?: BillPurchaseTotalDataParams,
): YTRequest<BillPurchaseTotalDataResponse> => {
  return {
    url: '/stock/purchase/bill/total/data',
    data,
  };
};

/**
 * 采购单据状态
 */
export const billPurchaseStatusSelectInput = (): YTRequest<any> => {
  return {
    url: '/stock/bill/statues',
  };
};

/**
 *获取业务类型
 */
export const billQueryPurchaseBusinessTypes = (): YTRequest<any> => {
  return {
    url: '/stock/purchase/bill/business/types',
  };
};

/** 采购单单据商品详情列表 */
export const billQueryPurchaseGoodsDetailList = (data: {
  page: number;
  pageSize: number;
  billId: string;
}): YTRequest<BillQueryPurchaseGoodsDetailDTO> => {
  return {
    url: '/stock/purchase/bill/detail/page/query',
    data,
  };
};

export const stockPurchaseBillDetailNoControlCostPageQuery = (data: {
  page: number;
  pageSize: number;
  billId: string;
}): YTRequest<BillQueryPurchaseGoodsDetailDTO> => {
  return {
    url: '/stock/purchase/bill/detail/no/control/cost/page/query',
    data,
  };
};

/**新增/编辑采购单校验 */
export const billCheckAddOrEditPurchaseBill = (
  data: AddPurchaseBillParams,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/purchase/bill/check/create/or/update',
    data,
  };
};

/** 新增采购单 */
export const billAddPurchaseBill = (
  data: Partial<AddPurchaseBillParams>,
): YTRequest<boolean> => {
  return {
    url: '/stock/purchase/bill/create',
    data,
  };
};

/** 编辑采购单 */
export const billEditPurchaseBill = (
  data: Partial<AddPurchaseBillParams>,
): YTRequest<boolean> => {
  return {
    url: '/stock/purchase/bill/update',
    data,
  };
};

/** 采购单详情 */
export const billQueryPurchaseBillDetail = (data: {
  id: string;
}): YTRequest<BillQueryPurchaseBillDetailDTO> => {
  return {
    url: '/stock/purchase/bill/query',
    data,
  };
};

/**
 * 单个删除采购单校验
 * 能否编辑采购单前校验
 */
export const billCheckCanEditOrDeletePurchaseBill = (data: {
  id: string;
  checkType: number; //1:编辑、2：删除
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/purchase/bill/check/update/or/delete',
    data,
  };
};

/** 单个删除采购单 */
export const billDeletePurchaseBill = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/purchase/bill/delete',
    data,
  };
};

/** 批量删除采购单 */
export const billBatchDeletePurchaseBill = (data: {
  // page: number;
  // pageSize: number;
  // billIdList: string[];
  // filterCompleteReturn?: boolean;
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/stock/purchase/bill/batch/delete',
    data,
  };
};

/** 批量获取单据商品详情 */
export const billPurchaseBillDetailGroupQuery = (data: {
  billId: string;
}): YTRequest<any> => {
  return {
    url: '/stock/purchase/bill/detail/group/query',
    data,
  };
};

/** 获取退货单关联单据 */
export const billPurchaseBillQueryResourceBill = (data: {
  billId: string;
}): YTRequest<any> => {
  return {
    url: '/stock/purchase/bill/query/resource/bill',
    data,
  };
};

/**取消单据*/
export const billPurchaseBillCancel = (id: string): YTRequest<boolean> => {
  return {
    url: '/stock/purchase/bill/cancel',
    data: {
      id,
    },
  };
};

/***采购入库单选择商品导入-返回任务id  */
export const billPurchaseImportTaskId = (data: {
  fileUrl?: string;
  fileSize?: number;
}): YTRequest<any> => {
  return {
    url: '/stock/purchase/bill/select/goods/import/start',
    data,
  };
};

/**采购入库单选择商品导入-查询结果 */
export const billPurchaseImportResult = (data: {
  taskId: string;
}): YTRequest<any> => {
  return {
    url: `/stock/purchase/bill/select/goods/import/result/${data.taskId}`,
    method: 'GET',
  };
};

/**采购订单终止 */
export const billClosePurchaseOrder = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: `/stock/purchase/bill/close/purchase/order`,
    data,
  };
};

/***采购订单批量推送云仓检查 */
export const batchPublishCloudWarehouseCheck = (data: {
  billType: BillTypeEnum;
  billIdList?: string[];
}): YTRequest<{
  resultType: 1 | 2;
  toastResult: {
    totalNum: number;
    failureNum: number;
  };
  effectiveIdList: string[];
  errorMessage: string;
  fail: boolean;
}> => {
  return {
    url: `/stock/batch/push/cloud/warehouse/check`,
    data,
  };
};
