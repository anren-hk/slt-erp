import type { YTRequest } from '@slt/net';
import type { BatchOperationResultVO } from '../common.types';
import type {
  BasicItemDownloadParams,
  ShopGoodsLocalGoodsSettingDimensionEnum,
  BasicItemMatchingDTO,
  ShopItemOperationRecord,
} from './item.interface';

const BASIC_PREFIX = '/basic/item';

/**
 * 下载商品
 */
export const basicItemSelectInput =
  (hideErrorTips = false) =>
  (data: BasicItemDownloadParams): YTRequest<string> => {
    return {
      url: `${BASIC_PREFIX}/download`,
      data,
      hideErrorTips,
    };
  };

export const basicItemMatchingPageQueryApi = `${BASIC_PREFIX}/matching/page/query`;

/**
 * 批量绑定
 */
export const basicItemMatchingBatchBind = (data: {
  platformItemSkuInfoList: Array<{
    platformSkuId: string;
    shopId: string;
  }>;
  goodsSkuId: string;
  /**  1 覆盖更新 2跳过绑定有关系的 */
  bindType: number;
}): YTRequest<boolean> => {
  return {
    url: `${BASIC_PREFIX}/matching/batch/bind`,
    data,
  };
};

/**
 * 批量解绑
 */
export const basicItemMatchingBatchUnbinding = (data: {
  platformItemSkuInfoList: Array<{
    platformSkuId: string;
    shopId: string;
  }>;
}): YTRequest<boolean> => {
  return {
    url: `${BASIC_PREFIX}/matching/batch/unbinding`,
    data,
  };
};

/**
 * 批量删除
 */
export const basicItemBatchDelete = (data: {
  deletePlatformSkuInfoList: { shopId: string; platformSkuId: string }[];
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: `${BASIC_PREFIX}/batch/delete`,
    data,
  };
};

/**
 * 批量商品上架
 */
export const basicItemListing = (data: {
  platformItemInfoList: Array<{
    platformItemId: string;
    shopId: string;
  }>;
}): YTRequest<string> => {
  return {
    url: `${BASIC_PREFIX}/listing`,
    data,
  };
};

/**
 * 批量商品下架
 */
export const basicItemOffSale = (data: {
  platformItemInfoList: Array<{
    platformItemId: string;
    shopId: string;
  }>;
}): YTRequest<string> => {
  return {
    url: `${BASIC_PREFIX}/off/sale`,
    data,
  };
};

/**
 * 进度条 商品下载 进度
 */
export const basicItemGetProcessing = (data: {
  processKey: string;
}): YTRequest<{
  total: number;
  currentPercent: number;
  failNum?: number;
  message: string;
}> => {
  return {
    url: `${BASIC_PREFIX}/get/processing`,
    data,
  };
};

/**
 * 取消下载
 */
export const basicItemCancelDownload = (): YTRequest<string> => {
  return {
    url: `${BASIC_PREFIX}/cancel/item/download`,
  };
};

/**
 * 批量生成本地商品
 */
export const basicBatchItemGenLocalGoods = (data: {
  platformItemIdList: Array<string>;
  shopId?: string;
}): YTRequest<BasicItemMatchingDTO[]> => {
  return {
    url: `${BASIC_PREFIX}/generate/local/goods`,
    data,
  };
};

/**
 * 平台商品查询根据店铺
 */
export const basicItemPlatformQueryByShopApi = `${BASIC_PREFIX}/item/list`;

/**
 * 更新线上店铺规格编码
 */
export const basicUpdateOnlineSkuCode = (data: {
  updateOnlineSkuCodeInfoDTOList: Array<{
    shopId: string;
    platformItemId: string;
    platformSkuId: string;
    updatePlatformSkuNo: string;
  }>;
}): YTRequest<any> => {
  return {
    url: `${BASIC_PREFIX}/update/online/sku/code`,
    data,
  };
};

/**
 * 更新线上店铺规格编码进度
 */
export const basicUpdateOnlineSkuCodeProcess = (data: {
  taskKey: string;
}): YTRequest<ShopItemOperationRecord[]> => {
  return {
    url: `${BASIC_PREFIX}/update/online/sku/code/process`,
    data,
  };
};
