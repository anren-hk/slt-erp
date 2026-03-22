import type { YTRequest } from '@slt/net';
import type {
  BasicOperateMarketGoodsOperateLogDTO,
  BasicOperateMarketGoodsOperateLogParams,
  BasicOperatePlatformItemListingRecordDTO,
  BasicOperatePlatformItemListingRecordParams,
  BasicOperateProductDistributionRecordDetailDTO,
  BasicOperateProductDistributionRecordDTO,
  BasicOperateProductDistributionRecordParams,
  PlatformItemListingOperateRecordDetailResponseVO,
} from './operate.interface';

/**
 * 选品市场商品操作记录
 */
export const basicOperateMarketGoodsOperateLog = (
  data?: BasicOperateMarketGoodsOperateLogParams,
): YTRequest<BasicOperateMarketGoodsOperateLogDTO> => {
  return {
    url: '/basic/operate/market/goods/operate/log',
    data,
  };
};

/**
 * 商品上下架记录
 */
export const basicOperatePlatformItemListingRecord = (
  data?: BasicOperatePlatformItemListingRecordParams,
): YTRequest<BasicOperatePlatformItemListingRecordDTO> => {
  return {
    url: '/basic/operate/platform/item/listing/record',
    data,
  };
};

/**
 * 商品上下架记录详情
 */
export const basicOperatePlatformItemListingRecordDetail = (data: {
  idList?: number[];
}): YTRequest<PlatformItemListingOperateRecordDetailResponseVO> => {
  return {
    url: '/basic/operate/platform/item/listing/record/detail',
    data,
  };
};

/**
 * 铺货记录
 */
export const basicOperateProductDistributionRecord = (
  data?: BasicOperateProductDistributionRecordParams,
): YTRequest<BasicOperateProductDistributionRecordDTO> => {
  return {
    url: '/basic/operate/product/distribution/record',
    data,
  };
};

/**
 * 铺货记录详情
 */
export const basicOperateProductDistributionRecordDetail = (data: {
  idList?: number[];
}): YTRequest<BasicOperateProductDistributionRecordDetailDTO> => {
  return {
    url: '/basic/operate/product/distribution/record/detail',
    data,
  };
};

/**
 * 铺货成功查看铺货明细
 */
export const basicOperateProductDistributionCheckDetail = (
  recordId: string,
): YTRequest<BasicOperateProductDistributionRecordDetailDTO> => {
  return {
    url: `/basic/operate/product/distribution/${recordId}/view`,
    method: 'GET',
  };
};

/**
 * 铺货成功查看多条铺货明细
 */
export const basicOperateProductDistributionCheckMultiMUtilDetail = (data: {
  ids: string;
}): YTRequest<BasicOperateProductDistributionRecordDetailDTO> => {
  return {
    url: `/basic/operate/product/distribution/view`,
    data,
  };
};
