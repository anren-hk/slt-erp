import type { YTRequest } from '@slt/net';
import type {
  AddSpecialPriceParams,
  AddSpecialPriceResponse,
  BatchEditSpecialPriceParams,
  DistributionPriceConfigSpecialAddDistributionResponse,
  DistributionPriceEnum,
  PriceLevelConfigItem,
  PriceLevelConfigListParams,
} from './distributionPrice.interface';
import type { CommonRecord } from 'packages/base-utils/src';

export const basicSpecialPriceListApi =
  '/basic/distribution/price/config/special/list';

/**新增特殊价 */
export const basicAddSpecialPrice = (
  data: AddSpecialPriceParams,
): YTRequest<AddSpecialPriceResponse> => {
  return {
    url: '/basic/distribution/price/config/special/create',
    data,
  };
};

/**批量删除特殊价 */
export const basicBatchDeleteSpecialPrice = (data: {
  ids: string;
}): YTRequest<any> => {
  return {
    url: '/basic/distribution/price/config/special/delete',
    data,
  };
};

/**批量修改特殊价 */
export const basicBatchEditSpecialPrice = (
  data: BatchEditSpecialPriceParams,
): YTRequest<any> => {
  return {
    url: '/basic/distribution/price/config/special/update/batch',
    data,
  };
};

/*客户价格枚举 */
export const basicQueryDistributionPriceEnum =
  (): YTRequest<DistributionPriceEnum> => {
    return {
      url: '/basic/distribution/price/config/enum/parameter',
    };
  };

/**新增分销等级价格 */
export const basicAddDistributionPriceLevel = (
  data: PriceLevelConfigListParams,
): YTRequest<any> => {
  return {
    url: '/basic/distribution/price/config/level/insert',
    data,
  };
};

/**编辑分销等级价格 */
export const basicEditDistributionPriceLevel = (
  data: PriceLevelConfigListParams,
): YTRequest<any> => {
  return {
    url: '/basic/distribution/price/config/level/update',
    data,
  };
};

/**查询分销等级价格 */
export const basicQueryDistributionPriceLevel = (): YTRequest<
  PriceLevelConfigItem[]
> => {
  return {
    url: '/basic/distribution/price/config/level/query',
  };
};

/**新增特殊价加入分销进度查询 */
export const basicDistributionPriceConfigSpecialAddDistribution = (
  taskId: string,
): YTRequest<DistributionPriceConfigSpecialAddDistributionResponse> => {
  return {
    url: `/basic/distribution/price/config/special/add/distribution/${taskId}`,
    method: 'GET',
  };
};

/**特殊价导入 */
export const basicQueryDistributionPriceConfigSpecialImport = (data: {
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
  fileType?: number;
  addType?: number;
}): YTRequest<CommonRecord> => {
  return {
    url: '/basic/distribution/price/config/special/import',
    data,
  };
};

/**根据规格Id 获取基础分销价、标准售价、成本价、最低售价、定价 */
export const basicQueryDistributionGoodsListSkuMultiplePrice = (data: {
  ids: string;
}): YTRequest<CommonRecord> => {
  return {
    url: '/basic/goods/list/sku/multiple/price',
    data,
  };
};
/**修改特殊价 */
export const basicQueryDistributionGoodsPriceConfigUpdateBatchV2 = (
  data: AddSpecialPriceParams,
): YTRequest<CommonRecord> => {
  return {
    url: '/basic/distribution/price/config/special/update/batch/v2',
    data,
  };
};
