import type { DistributionOperationType } from 'packages/utils/src';
import type {
  CommonTableRequestParams,
  CommonTableResultVO,
} from '../common.types';

export type BasicOperateMarketGoodsOperateLogParams =
  CommonTableRequestParams & {
    operateType?: number;
    distributionCodeList?: string[];
    distributionCode?: string;
    distributionCodeListVagueType?: number;
    distributionName?: string;
    isbnList?: string[];
    isbn?: string;
    isbnListVagueType?: number;
    operateTimeStart?: string;
    operateTimeEnd?: string;
  };

/**
 * MarketGoodsOperateRecordResponseVO
 */
export type MarketGoodsOperateRecordResponseVO = {
  bookName?: string;
  createUserId?: number;
  createUserName?: string;
  /** 判断分销商品 */
  distributionType?: number;
  distributionCode?: string;
  distributionName?: string;
  isbn?: string;
  mainUrl?: string;
  operateTime?: string;
  /**
   * 0:下架 1:上架
   */
  operateType?: number;
};

export type BasicOperateMarketGoodsOperateLogDTO =
  CommonTableResultVO<MarketGoodsOperateRecordResponseVO>;

/**
 * PlatformItemListingOperateRecordResponseVO
 */
export type PlatformItemListingOperateRecordResponseVO = {
  createUserId?: number;
  createUserName?: string;
  failureCount?: number;
  isDelete?: number;
  isEnable?: number;
  id?: number;
  modifiedUserId?: number;
  modifiedUserName?: string;
  operationStatus?: number;
  operationTime?: string;
  operationType?: number;
  platformCode?: string;
  platformName?: string;
  platformUrl?: string;
  shopId?: number;
  shopName?: string;
  successCount?: number;
  totalGoodsCount?: number;
};

export type BasicOperatePlatformItemListingRecordParams =
  CommonTableRequestParams & {
    goodsNo?: string;
    goodsNoList?: string[];
    goodsNoListVagueType?: number;
    idList?: number[];
    operateStatus?: number;
    operateTimeEnd?: string;
    operateTimeStart?: string;
    operateType?: number;
    platformItemNoList?: string[];
    platformItemNoListVagueType?: number;
    platformNo?: string;
    platformCode?: number;
    shopId?: number;
    tenantId?: number;
  };

export type BasicOperatePlatformItemListingRecordDTO =
  CommonTableResultVO<PlatformItemListingOperateRecordResponseVO>;

/**
 *
 * cn.yt.slt.basic.provider.controller.operate.response.PlatformItemListingOperateRecordDetailResponseVO.ItemListingOperateRecordDetail
 *
 * ItemListingOperateRecordDetail
 */
export type ItemListingOperateRecordDetail = {
  errorMsg?: string;
  goodsSpuName?: string;
  goodsSpuNo?: string;
  mainUrl?: string;
  platformItemName?: string;
  platformItemNo?: string;
  status?: number;
};

/**
 * PlatformItemListingOperateRecordDetailResponseVO
 */
export type OperateRecordDetailResponseVO<ListDetail> = {
  failCount?: number;
  failList?: ListDetail[];
  successCount?: number;
  successList?: ListDetail[];
};

export type PlatformItemListingOperateRecordDetailResponseVO =
  OperateRecordDetailResponseVO<ItemListingOperateRecordDetail>;

/**
 * Request
 *
 * ProductDistributionOperateRecordQuery
 */
export type BasicOperateProductDistributionRecordParams =
  CommonTableRequestParams & {
    distributionEndTime?: string;
    distributionSkuCode?: string;
    distributionSkuCodeList?: string[];
    distributionSkuCodeListVagueType?: number;
    distributionSource?: number;
    distributionSpuCode?: string;
    distributionSpuCodeList?: string[];
    distributionSpuCodeListVagueType?: number;
    distributionSpuName?: string;
    distributionStartTime?: string;
    distributionStatus?: number;
    idList?: number[];
    platformCode?: number;
    shopId?: number;
    tenantId?: number;
  };

/**
 * ProductDistributionOperateRecordResponseVO
 */
export type ProductDistributionOperateRecordResponseVO = {
  createUserId?: number;
  createUserName?: string;
  distributionSource?: number;
  distributionStatus?: number;
  distributionTime?: string;
  failedCount?: number;
  id?: number;
  modifiedUserId?: number;
  modifiedUserName?: string;
  platformCode?: number;
  platformUrl?: string;
  shopId?: number;
  shopName?: string;
  successfulCount?: number;
  totalProducts?: number;
  platformType?: string;
  rolloutOptType?: DistributionOperationType;
};

export type BasicOperateProductDistributionRecordDTO =
  CommonTableResultVO<ProductDistributionOperateRecordResponseVO>;

/**
 *
 * cn.yt.slt.basic.provider.controller.operate.response.ProductDistributionOperateRecordDetailResponseVO.DistributionDetail
 *
 * DistributionDetail
 */
export type DistributionDetail = {
  goodsSpuId?: string;
  distributionSpuId?: string;
  distributionSpuCode?: string;
  distributionSpuName?: string;
  distributionStatus?: number;
  failureReason?: string;
  id?: number;
  mainUrl?: string;
  operationRecordId?: number;
  tenantId?: number;
  distributionType?: number;
};

export type BasicOperateProductDistributionRecordDetailDTO =
  OperateRecordDetailResponseVO<DistributionDetail>;
