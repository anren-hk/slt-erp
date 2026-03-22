import type { YTRequest } from '@slt/net';
import { OfficialGoodsType } from '../boss/goods/category.type';
import type {
  BannerVO,
  BmsHomepageBannersParams,
  BmsHomepageContentZoneDTO,
  BmsHomepageMarketGoodsRecommendDTO,
  BmsHomepageMarketGoodsRecommendParams,
  CategoryItem,
  SupplierListType,
} from './marketHome.interface';

/** 选品市场官方类目 */
export const bmsMarketCommonCategoryTree = (): YTRequest<CategoryItem[]> => {
  return {
    url: '/bms/market/common/category/tree',
    data: {
      goodsTypeId: OfficialGoodsType['图书'], // 图书类目id
    },
  };
};

/**
 * 选品市场首页获取banner数据
 * 1首页大屏banner、2活动banner，通过参数区分
 */
export const bmsHomepageBanners = (
  data: BmsHomepageBannersParams,
): YTRequest<BannerVO[]> => {
  return {
    method: 'GET',
    url: `/bms/homepage/banners?type=${data.type}`,
  };
};

/**
 * 选品市场首页获取推荐商品数据
 */
export const bmsHomepageMarketGoodsRecommend = (
  data: BmsHomepageMarketGoodsRecommendParams,
): YTRequest<BmsHomepageMarketGoodsRecommendDTO> => {
  return {
    url: '/bms/homepage/market/goods/recommend',
    data,
  };
};

/** 内容专区不同模块id */
export enum HomepageContentZoneId {
  /** 独家供应商 */
  ExclusiveSuppliers = '4899916394579099651',
  /** 热销排行榜 */
  HotRankings = '4899916394579099650',
  /** 爆品专区 */
  HotProducts = '4899916394579099649',
}

/**
 * 选品市场首页获取独家供应商、热销排行榜、爆品专区数据
 * 通过id区分
 */
export const bmsHomepageContentZone = (data: {
  id: HomepageContentZoneId;
}): YTRequest<BmsHomepageContentZoneDTO> => {
  return {
    url: '/bms/homepage/content/zone',
    data,
  };
};

/** 获取平台list */
export const bmsMarketCommonPlatformList = (): YTRequest<
  {
    key: string;
    value: string;
    extra: string;
  }[]
> => {
  return {
    url: '/bms/market/common/platform/list',
  };
};

/** 获取密文平台list */
export const bmsMarketCommonPlatformEncryptList = (): YTRequest<
  {
    key: string;
    value: string;
    extra: string;
  }[]
> => {
  return {
    url: '/bms/market/common/platform/encrypt/list',
  };
};

/** 选品市场获取供应商list */
export const bmsMarketCommonSupplierList = (data: {
  supplierName?: string;
  supplierListType?: SupplierListType;
}): YTRequest<
  {
    key: string;
    value: string;
    extra: string;
  }[]
> => {
  return {
    url: '/bms/market/common/supplier/list',
    data,
  };
};

/** 后台-选品市场商品管理-已上架 商品排序设置 */
export const bmsMarketCommonSearchSortSetting = (data: {
  numLatitudeType?: number;
  timeLatitudeType: number;
}): YTRequest<boolean> => {
  return {
    url: '/bms/market/common/search/sort/setting',
    data,
  };
};

/** 后台-选品市场商品管理-已上架 商品排序设置-获取搜索排序设置 */
export const bmsMarketCommonSearchSortInfo = (): YTRequest<{
  numLatitudeType?: number;
  timeLatitudeType: number;
}> => {
  return {
    url: '/bms/market/common/search/sort/info',
    method: 'GET',
  };
};
