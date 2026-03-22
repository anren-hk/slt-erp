import type { YTRequest } from '@slt/net';
import type {
  StockSaleTargetCreateParams,
  StockSaleTargetDetailQueryVO,
  StockSaleTargetExecuteQueryVO,
  StockSaleTargetListQueryParams,
  StockSaleTargetListVO,
} from './target.types';

/** 销售目标管理列表 */
export const stockSaleTargetListQuery = (
  data?: StockSaleTargetListQueryParams,
): YTRequest<StockSaleTargetListVO> => {
  return {
    url: '/stock/sales/target/page/data',
    data,
  };
};

/** 终止/取消终止/删除 销售目标 */
export const stockSalesTargetUpdateStatus = (data: {
  ids: string[];
  /**
   * 目标状态：4=终止 5=取消终止 6=删除
   */
  targetStatus?: number;
}): YTRequest<StockSaleTargetListVO> => {
  return {
    url: '/stock/sales/target/update/status',
    data,
  };
};

/** 新增/编辑销售目标设置 */
export const stockSaleTargetCreateOrUpdate = (
  data: StockSaleTargetCreateParams,
): YTRequest<StockSaleTargetListVO> => {
  return {
    url: '/stock/sales/target/create/or/update',
    data,
  };
};

/** 获取销售目标设置 */
export const stockSalesTargetDetail = (data: {
  salesTargetId: string;
}): YTRequest<StockSaleTargetDetailQueryVO> => {
  return {
    url: '/stock/sales/target/detail',
    data,
  };
};

/** 获取销售目标执行情况，列表分页 */
export const stockSalesTargetExecuteDetail = (data?: {
  salesTargetId: string;
  page?: number;
  pageSize?: number;
}): YTRequest<StockSaleTargetExecuteQueryVO> => {
  return {
    url: '/stock/sales/target/execute/detail',
    data,
  };
};

/** 获取销售目标执行情况头部信息 */
export const stockSalesTargetExecuteTotal = (data?: {
  salesTargetId: string;
}): YTRequest<StockSaleTargetExecuteQueryVO> => {
  return {
    url: '/stock/sales/target/execute/total',
    data,
  };
};

/** 新增或修改前判断是否有重复的记录 */
export const stockSalesTargetCheckDuplicate = (data?: {
  /**
   * 修改时必填
   */
  id?: string;
  assessDimension: number;
  assessIndex: number;
  decomposeDept: number;
  decomposeShop: number;
  decomposeMonth: number;
  timeRange: string;
}): YTRequest<string> => {
  return {
    url: '/stock/sales/target/check/duplicate',
    data,
  };
};
