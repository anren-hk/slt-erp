import type { YTRequest } from '@slt/net';
import type {
  AddSaleBillParams,
  BillSaleBillTotalDataResponse,
  BillSalePageQueryParams,
  BillSalePageQueryResponse,
} from './sale.interface';
import type { SalesReturnedDetailDTO } from './salesReturn.interface';
import type { CheckResultParams } from './purchase.interface';
import type { BillOperationResultVO } from '../common.types';

/**
 * 出库单列表接口
 */
export const billSalePageQuery = (
  params?: BillSalePageQueryParams,
): YTRequest<BillSalePageQueryResponse> => {
  return {
    url: '/stock/sale/bill/page/query',
    data: params,
  };
};

/**
 * 出库单列表，数据合计
 */
export const billSaleBillTotalDataService = (
  data?: BillSalePageQueryParams,
): YTRequest<BillSaleBillTotalDataResponse> => {
  return {
    url: '/stock/sale/bill/total/data',
    data,
  };
};

/**
 *出库单据状态
 */
export const billSaleStatusSelectInput = (): YTRequest<any> => {
  return {
    url: '/stock/bill/statues',
  };
};

/**
 *获取业务类型
 */
export const billQuerySaleBusinessTypes = (): YTRequest<any> => {
  return {
    url: '/stock/sale/bill/business/types',
  };
};

/**出库单单据商品详情列表 */
export const billQuerySaleGoodsDetailList = (data: {
  page: number;
  pageSize: number;
  billId?: string;
  billIdList?: string[];
}): YTRequest<any> => {
  return {
    url: '/stock/sale/bill/detail/page/query',
    data,
  };
};

/**
 * 分组获取订单详情
 */
export const billQuerySaleAllGoodsDetailList = (data: {
  page: number;
  pageSize: number;
  billId?: string;
  billIdList?: string[];
}): YTRequest<any> => {
  return {
    url: '/stock/sale/bill/detail/group/query',
    data,
  };
};
/**新增/编辑采购入库单校验 */
export const billCheckAddOrEditSaleBill = (
  data: any,
): YTRequest<BillOperationResultVO> => {
  return {
    url: '/stock/sale/bill/check/create/or/update',
    data,
  };
};

/** 新增销售出库单/销售退货单 */
export const billAddSaleBill = (data: AddSaleBillParams): YTRequest<string> => {
  return {
    url: '/stock/sale/bill/create',
    data,
  };
};

/** 编辑销售出库单/销售退货单 */
export const billEditSaleBill = (
  data: AddSaleBillParams,
): YTRequest<string> => {
  return {
    url: '/stock/sale/bill/update',
    data,
  };
};

/** 销售出库单/销售退货单详情 */
export const billQuerySaleBillDetail = (data: {
  id: string;
}): YTRequest<SalesReturnedDetailDTO> => {
  return {
    url: '/stock/sale/bill/query',
    data,
  };
};

/**
 * 单个删除出库单校验
 * 能否编辑出库单前校验
 */
export const billCheckCanEditOrDeleteSaleBill = (data: {
  id: string;
  checkType: number; //1:编辑、2：删除
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/sale/bill/check/delete/or/update',
    data,
  };
};

/**
 * 出库单个删除
 */
export const billDeleteSaleBill = (params: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/sale/bill/delete',
    data: params,
  };
};

/**
 * 出库单批量删除
 */
export const billBatchDeleteSaleBill = (params: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/stock/sale/bill/batch/delete',
    data: params,
  };
};
