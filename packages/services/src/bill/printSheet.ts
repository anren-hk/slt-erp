import type { YTRequest } from '@slt/net';
import type { CommonSelectEnumString } from '@slt/utils';
import type {
  PrintingBillCreateRequest,
  PrintingBillReceiveRecordCreateRequest,
  BillPrintingBillDetailResponse,
  PrintingBillBatchOrderRequest,
  PrintingBillOfferCreateRequest,
  PrintingBillDeliveryRecordCreateRequest,
  PrintingBillAddressDetailVO,
  PrintingBillPageQueryParams,
  PrintingBillVO,
  PrintingBillOfferVO,
} from './printSheet.type';
import type {
  BatchOperationResultVO,
  CommonTableResultVO,
} from '../common.types';
import type { CheckResultParams } from './purchase.interface';

/** -------------------------------------印刷申请单------------------------------------- */
/** 印刷申请单，单据关闭 */
export const printingBillCloseOrder = (data?: {
  id: string;
  /** 关闭原因 */
  closeReason: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/close/order',
    data,
  };
};
/** 印刷申请单，确认报价 */
export const printingBillOfferConfirm = (data?: {
  billId: string;
  /** 实际采购成本 */
  actualSalePrice: number;
}): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/offer/confirm',
    data,
  };
};
/** 印刷申请单，拒绝报价 */
export const printingBillOfferReject = (data?: {
  billId: string;
  /** 拒绝原因 */
  rejectReason: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/offer/reject',
    data,
  };
};
/** 印刷申请单，确认收货 */
export const printingBillReceiveRecordCreate = (
  data?: PrintingBillReceiveRecordCreateRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/receive/record/create',
    data,
  };
};
/** 新增印刷申请单，新增成功res.data需要返回id */
export const printingBillCreate = (
  data?: PrintingBillCreateRequest,
): YTRequest<string> => {
  return {
    url: '/stock/printing/bill/create',
    data,
  };
};
/** 编辑印刷申请单  */
export const printingBillUpdate = (
  data?: PrintingBillCreateRequest,
): YTRequest<string> => {
  return {
    url: '/stock/printing/bill/update',
    data,
  };
};
/** 印刷申请单/通知单详情 */
export const printingBillQuery = (data?: {
  id: string;
}): YTRequest<
  PrintingBillCreateRequest & { cascadeNodeList: CommonSelectEnumString[] }
> => {
  return {
    url: '/stock/printing/bill/query',
    data,
  };
};
/**新增/编辑印刷申请单校验 */
export const printingBillCheckCreateOrUpdate = (
  data: PrintingBillCreateRequest,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/printing/bill/check/create/or/update',
    data,
  };
};

/** 印刷申请单批量删除 */
export const printingBillBatchDelete = (params: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/stock/printing/bill/batch/delete',
    data: params,
  };
};

/** -------------------------------------印刷通知单------------------------------------- */
/** 印刷通知单，批量接受订单 */
export const printingBillBatchReceiveOrder = (
  data?: PrintingBillBatchOrderRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/batch/receive/order',
    data,
  };
};
/** 印刷通知单，批量拒绝订单 */
export const printingBillBatchRejectOrder = (
  data?: PrintingBillBatchOrderRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/batch/reject/order',
    data,
  };
};

/** 印刷通知单，报价 */
export const printingBillOfferCreate = (
  data?: PrintingBillOfferCreateRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/offer/create',
    data,
  };
};
/** 印刷通知单，获取最新报价 */
export const printingBillOfferQueryLast = (data?: {
  billId: string;
}): YTRequest<PrintingBillOfferVO> => {
  return {
    url: '/stock/printing/bill/offer/query/last',
    data,
  };
};

/** 印刷通知单，发货公共接口 */
export const printingBillDeliveryRecordCreate = (
  data?: PrintingBillDeliveryRecordCreateRequest,
): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/delivery/record/create',
    data,
  };
};
/** 印刷通知单，发货获取地址列表 */
export const printingBillQueryAddressDetailList = (data?: {
  billId: string;
}): YTRequest<PrintingBillAddressDetailVO[]> => {
  return {
    url: '/stock/printing/bill/query/address/detail/list',
    data,
  };
};

/** -------------------------------------公共------------------------------------- */
/** 印刷单，单据删除 */
export const printingBillDelete = (data?: {
  /** 单据id */
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/printing/bill/delete',
    data,
  };
};
/** 印刷单，单据删除、编辑前校验 */
export const printingBillCheckUpdateOrDelete = (data?: {
  /** 单据id */
  id: string;
  /** 校验类型：1-更新 2-删除 */
  checkType: number;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/printing/bill/check/update/or/delete',
    data,
  };
};
/** 印刷单，单据关闭前校验 */
export const printingBillCheckCloseOrder = (data?: {
  /** 单据id */
  id: string;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/printing/bill/check/close/order',
    data,
  };
};

/** 印刷申请单/通知单，分页查询请求 */
export const printingBillPageQuery = (
  data?: PrintingBillPageQueryParams,
): YTRequest<CommonTableResultVO<PrintingBillVO>> => {
  return {
    url: '/stock/printing/bill/page/query',
    data,
  };
};
/** tabs数据获取 */
export const billPrintingBillDetail = (data?: {
  id: string;
}): YTRequest<BillPrintingBillDetailResponse> => {
  return {
    url: '/stock/printing/bill/detail',
    data,
  };
};
