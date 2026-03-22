import type { YTRequest } from '@slt/net';
import type {
  AdjustPriceBillCheckCreateOrUpdateParams,
  AdjustPriceBillDetailBO,
  AdjustPriceBillDetailType,
  AdjustPriceBillListType,
  GoodsPriceAdjustmentListType,
} from './stockGoodsPriceAdjust.type';
import type { CheckResultParams } from '../bill/purchase.interface';
import type { BatchOperationResultVO } from '../common.types';

//新增更新调价单
export const adjustPriceBillCreateUpdate = (
  data: AdjustPriceBillCheckCreateOrUpdateParams,
): YTRequest<string> => {
  return {
    url: '/stock/adjust/price/bill/create/update',
    data,
  };
};

// 新增或更新调价单校验
export const adjustPriceBillCheckCreateOrUpdate = (
  data: AdjustPriceBillCheckCreateOrUpdateParams,
): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/adjust/price/bill/check/create/or/update',
    data,
  };
};

//校验单据重复
export const adjustPriceBillBillNoRepeated = (data: {
  id?: string;
  billNo: string;
  businessType: string;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/adjust/price/bill/bill/no/repeated',
    data,
  };
};

//单据详情
export const adjustPriceBillDetail = (data: {
  id?: string;
}): YTRequest<AdjustPriceBillDetailType> => {
  return {
    url: '/stock/adjust/price/bill/detail',
    data,
  };
};

//单据商品明细
export const stockAdjustPriceBillGoodsDetailList = (data: {
  id?: string;
}): YTRequest<AdjustPriceBillDetailBO[]> => {
  return {
    url: '/stock/adjust/price/bill/detail/list',
    data,
  };
};

// 单据列表
export const adjustPriceBillList = (
  data?: AdjustPriceBillListType,
): YTRequest<{ list: GoodsPriceAdjustmentListType[] }> => {
  return {
    url: '/stock/adjust/price/bill/list',
    data,
  };
};

// 删除调价单据
export const adjustPriceBillDelete = (data?: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/adjust/price/bill/delete',
    data,
  };
};

// 批量删除调价单据

export const adjustPriceBillBatchDelete = (data?: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/stock/adjust/price/bill/batch/delete',
    data,
  };
};
