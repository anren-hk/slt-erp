import type { YTRequest } from '@slt/net';
import type {
  StockInventoryInfoQuerySkuInventoryDTO,
  stockTakeCreateParams,
} from './stockInventoryCheck.type';
import type { CheckResultParams } from '../bill/purchase.interface';
import type { BatchOperationResultVO } from '../common.types';

/**创建盘点单 */
export const stockTakeCreate = (
  data: stockTakeCreateParams,
): YTRequest<boolean> => {
  return {
    url: '/stock/stock/take/create',
    data,
  };
};

/**盘点单列表接口 */
export const stockTakePageQuery = (data?: any): YTRequest<any> => {
  return {
    url: '/stock/stock/take/page/query',
    data,
  };
};

/**盘点单商品详情 */
export const inventoryCheckQueryDetail = (data: {
  id: string;
}): YTRequest<any> => {
  return {
    url: '/stock/stock/take/query',
    data,
  };
};

/**
 * 单个删除盘点单校验
 * 能否编辑盘点单前校验
 */
export const stockTakeUpdateOrDeleteCheck = (data: {
  id: string;
  billNo: string;
  businessType: number;
  billStatus: number;
  checkType: number;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/stock/take/update/or/delete/check',
    data,
  };
};

/**创建编辑盘点单前校验 */
export const stockTakeCreateOrUpdateCheck = (data: {
  id: string;
  billNo: string;
  businessType: number;
  billStatus: number;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/stock/take/create/or/update/check',
    data,
  };
};

/**单个删除盘点单 */
export const deleteInventoryCheck = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/stock/take/delete',
    data,
  };
};

/**批量删除盘点单 */
export const batchDeleteInventoryCheck = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/stock/stock/take/batch/delete',
    data,
  };
};

/**更新盘点单 */
export const stockTakeUpdate = (
  data: stockTakeCreateParams,
): YTRequest<boolean> => {
  return {
    url: '/stock/stock/take/update',
    data,
  };
};

/**获取商品的实际库存 */
export const stockInventoryInfoQuerySkuInventory = (data: {
  warehouseId: string;
  skuIdList: string[];
}): YTRequest<StockInventoryInfoQuerySkuInventoryDTO[]> => {
  return {
    url: '/stock/inventory/info/query/sku/inventory',
    data,
  };
};

export const stockInventoryInfoQuerySkuInventoryV2 = (data: {
  warehouseId?: string;
  skuIdList: string[];
}): YTRequest<StockInventoryInfoQuerySkuInventoryDTO[]> => {
  return {
    url: '/stock/inventory/info/query/sku/inventory/v2',
    data,
  };
};

/**盘点单单号重复校验 */
export const stockBillNoRepeated = (data: {
  id?: string;
  billNo: string;
  businessType: string;
}): YTRequest<CheckResultParams> => {
  return {
    url: '/stock/bill/no/repeated',
    data,
  };
};
