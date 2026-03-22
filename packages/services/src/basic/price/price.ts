import type { YTRequest } from '@slt/net';
import type {
  BasicPriceRetrievalLevelConfigConfirmSaveParams,
  BasicPriceRetrievalLevelConfigQueryLevelPurchasePriceVO,
  BasicPriceRetrievalLevelConfigVO,
  DetailListType,
} from './price.type';

import type { BatchOperationResultVO } from '@slt/services';
/**
 * @description: 价格取值优先级列表查询接口
 */
export const basicPriceRetrievalLevelConfig = (
  type: number,
): YTRequest<BasicPriceRetrievalLevelConfigVO[]> => {
  return {
    url: `/basic/price/retrieval/level/config/query/price/retrieval/level/${type}`,
    method: 'GET',
  };
};

/**
 * @description: 修改价格取值优先级
 */
export const basicPriceRetrievalLevelConfigConfirmSave = (
  data: BasicPriceRetrievalLevelConfigConfirmSaveParams,
): YTRequest<boolean> => {
  return {
    url: `/basic/price/retrieval/level/config/confirm/save`,
    data,
  };
};

/**
 * @description: 根据优先级获取商品的价格
 */
export const basicPriceRetrievalLevelConfigQueryLevelPurchasePrice = (data: {
  skuIdList: string[];
  supplierId?: string;
  warehouseId?: string;
}): YTRequest<BasicPriceRetrievalLevelConfigQueryLevelPurchasePriceVO> => {
  return {
    url: '/basic/price/retrieval/level/config/query/level/purchase/price',
    data,
  };
};

/**
 * @description: 采购价批量设置
 */
export const basicPriceRetrievalLevelConfigQueryGoodsSpecialPrice = (data: {
  skuIdList: string[];
  supplierId?: string;
  warehouseId?: string;
  id: number | string;
  isNumberCustomFiled?: boolean;
  definedFieldCode?: any;
  //客户id
  customerId?: string | null;
  /*运算值**/
  calculateValue?: number;
  /*运算符号 */
  calculateType?: number;
  /*百分比*/
  percent?: number;
}): YTRequest<BatchOperationResultVO & { detailList: DetailListType[] }> => {
  return {
    url: '/basic/price/retrieval/level/config/query/goods/special/price',
    data,
  };
};
