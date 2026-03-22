import type { YTRequest } from '@slt/net';
import type { CommonRecord } from '@slt/base-utils';
import type {
  GoodsCombineType,
  GoodsInfoSyncConfigType,
  DistributionTypeEnum,
} from '@slt/utils';
import type { CategorySpuQueryTreeDTO } from './category.type';
import type {
  BasicGoodsCombinationDetailByIdsDTO,
  BasicGoodsCombinationDetailByIdsParams,
  BasicGoodsDistributionLevelPriceFindOneDTO,
  BasicGoodsListQueryParams,
  BasicGoodsListSkuPriceDTO,
  BasicGoodsListSkuPriceParams,
  BasicBatchModifyGoodsNameParams,
  BasicGoodsPageSkuDTO,
  BasicGoodsTotalDataCommonResponse,
  BasicGoodsTotalDataParams,
  BasicModifyBaseInfoParams,
  GoodsChangeConfigSyncSaveOrUpdateParams,
  GoodsChangeConfigUpdateParams,
  GoodsChangeSyncConfigByTypeDTO,
  BasicGoodsBatchUpdateBrandParams,
  GoodsSpuVO,
  SkuPriceList,
  BasicGoodsBatchUpdatePressParams,
  SkuNoChangeMatchOtherVO,
  BasicGoodsCombinationStockParams,
  BasicGoodsCombinationStockVO,
  BasicGoodsBatchUpdatePriceCheckParams,
  BasicGoodBatchUpdateReferenceCostParams,
  BasicGoodsCombinationDetailIdDTO,
  BasicGoodsSkuSelectInputMoreVO,
  GoodsSkuDetailVO,
} from './goods.type';
import type { BatchOperationResultVO } from '../../common.types';
import type { ImportFileTypeEnum } from '@slt/utils';
import type { DistributionPriceConfigSpecialAddDistributionResponse } from '../distributionPrice.interface';

/** Spu分页列表查询 */
export const basicGoodsPageSpuUrl = '/basic/goods/page/spu';
/**
 * Spu分页列表查询v2
 * 增加了批量查询的结果弹窗字段
 */
export const basicGoodsPageSpuUrlV2 = '/basic/goods/page/spu/v2';

/** 引用商品列表查询 */
export const basicGoodsListRefSpuUrl = '/basic/goods/list/ref/spu';

/** Sku分页列表查询 */
export const basicGoodsPageSkuUrl = '/basic/goods/page/sku';
/**
 * Sku分页列表查询v2
 * 增加了批量查询的结果弹窗字段
 */
export const basicGoodsPageSkuUrlV2 = '/basic/goods/page/sku/v2';

/** 后台商品管理列表 */
export const basicGoodsBackstageList = '/basic/goods/backstage/list';

/** 商品控价管理列表 */
export const basicGoodsPriceControlPageUrl = '/basic/goods/price/control/page';

/** 通过商品编号获取商品信息 */
export const basicGoodsNo = (data: {
  booksId: string;
}): YTRequest<string[]> => {
  return {
    method: 'GET',
    url: '/basic/goods/list/goods/no',
    data,
  };
};
/** 批量删除商品信息 */
export const goodsBatchDeleteSpu = (data: {
  ids: string;
  draft: number;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/goods/batch/delete/spu',
    data,
  };
};

/** Sku商品信息，数据统计 */
export const goodsTotalDataService = (
  data: BasicGoodsTotalDataParams,
): YTRequest<BasicGoodsTotalDataCommonResponse> => {
  return {
    url: '/basic/goods/total/data',
    data,
  };
};

/** 批量删除sku信息 */
export const goodsBatchDeleteSku = (ids: string): YTRequest<boolean> => {
  return {
    url: '/basic/goods/batch/delete/sku',
    data: {
      ids,
    },
  };
};

/** 批量启用商品 */
export const goodsBatchEnableSpu = (
  ids: string,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/goods/batch/enable/spu',
    data: {
      ids,
    },
  };
};

export const goodsBatchEnableSku = (ids: string): YTRequest<CommonRecord> => {
  return {
    url: '/basic/goods/batch/enable/sku',
    data: {
      ids,
    },
  };
};

/** 批量停用商品 */
export const goodsBatchDisableSpu = (data: {
  ids: string;
  continueFlag?: boolean;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/goods/batch/disable/spu',
    data,
  };
};

export const goodsBatchDisableSku = (ids: string): YTRequest<CommonRecord> => {
  return {
    url: '/basic/goods/batch/disable/sku',
    data: {
      ids,
    },
  };
};

/** 新增或编辑商品 */
export const basicGoodsAddOrUpdate = (
  data: CommonRecord,
): YTRequest<{
  goodsId?: string;
  failedList?: {
    goodsSkuNo?: string;
    goodsSkuName?: string;
    failedReason?: string;
    goodsSkuId?: string;
  }[];
}> => {
  return {
    url: '/basic/goods/add/or/update',
    data,
  };
};

/** 通过id获取商品信息 包含规格信息 */
export const basicGoodsSpuDetailById = (
  data: {
    goodsId: string;
  },
  hideErrorTips = false,
): YTRequest<GoodsSpuVO> => {
  return {
    url: '/basic/goods/spu/detail/by/id',
    method: 'GET',
    data,
    hideErrorTips,
  };
};

/** 通过id获取sku商品信息 */
export const basicGoodsListSku = (data: {
  goodsId: string;
}): YTRequest<CommonRecord> => {
  return {
    url: '/basic/goods/list/sku',
    method: 'GET',
    data,
  };
};

/** 校验商品编码是否重复 */
export const basicGoodsCheckOuterId = (
  data: CommonRecord,
): YTRequest<boolean> => {
  return {
    url: '/basic/goods/check/outer/id',
    data,
  };
};

/** 草稿箱列表查询 */
export const listGoodsSpuDraftUrl = '/basic/goods/list/spu/draft';

/** 分页查询所有的商品 不包含租户信息 */
export const basicGoodsListAllItemExcludeTenantId = (data: {
  page: number;
  pageSize: number;
  goodsNoList: string[];
  goodsName: string;
  booksName: string;
  isbnList: string[];
  publisherId: number;
  author: string;
  goodsSkuNoList: string[];
  goodsSkuName: string;
  goodsSkuNo: string;
  goodsNo: string;
  isbn: string;
}): YTRequest<{
  list?: Array<{
    goodsId?: number;
    mainPicList?: Array<{
      url?: string;
      order?: number;
    }>;
    goodsNo?: string;
    goodsName?: string;
    goodsSkuNo?: string;
    goodsSkuName?: string;
    isbn?: string;
    bookName?: string;
    pricingPrice?: number;
    publisherName?: string;
    publisherId?: number;
    author?: string;
    goodsTypeName?: string;
    goodsTypeId?: number;
    creatUser?: string;
    gmtCreate?: string;
  }>;
  page?: number;
  total?: number;
  pageSize?: number;
  totalPage?: number;
}> => ({
  url: '/basic/goods/listAllItemExcludeTenantId',
  data,
});

/** 商品分类树 */
export const basicGoodsCategorySpuQueryTree = (data: {
  goodsType?: GoodsCombineType;
  parentId?: string;
  categoryName?: string;
  /** 租户类型 1 - 官方 2 - 租户 */
  tenantType?: number;
  /**
   * 是下拉框树查询
   * 这里分为左侧树和下拉框树。左侧树需要返回《全部》类目
   */
  searchInputTree?: boolean;
  defaultCategory?: boolean;
}): YTRequest<Array<CategorySpuQueryTreeDTO>> => {
  return {
    url: '/basic/goods/category/spu/query/tree',
    data,
  };
};

export const basicGoodsCategorySpuCreate = (data: {
  goodsTypeId?: number | string;
  goodsType?: number | string;
  parentId?: string;
  categoryName?: string;
  sort?: number;
}): YTRequest<CommonRecord> => {
  return {
    url: '/basic/goods/category/spu/create',
    data,
  };
};

export const basicGoodsCategorySpuUpdate = (data: {
  id: number;
  categoryName?: string;
  sort?: number;
  parentId?: string;
  sortedIds?: number[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/goods/category/spu/update',
    data,
  };
};

export const basicGoodsCategorySpuDelete = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/goods/category/spu/delete',
    data,
  };
};

/** 组合商品分页列表查询Url */
export const basicGoodsCombinationListQueryUrl =
  '/basic/goods/combination/list/query';

/** 组合商品详情 */
export const basicGoodsCombinationGoodsInfoId = (data: {
  id: string;
}): YTRequest<CommonRecord> => {
  return {
    url: `/basic/goods/combination/goods/info/${data.id}`,
    method: 'GET',
  };
};

/** 组合商品组合详情 */
// /goods/combination/detail/{id}
export const basicGoodsCombinationDetailId = (data: {
  id: string;
}): YTRequest<BasicGoodsCombinationDetailIdDTO[]> => {
  return {
    url: `/basic/goods/combination/detail/${data.id}`,
    method: 'GET',
  };
};

/** 通过资料Id 查询控价弹窗 */
export const basicGoodsPriceControlDetail = (data: {
  distributionSpuIds: string[];
}): YTRequest<CommonRecord[]> => {
  return {
    url: '/basic/goods/price/control/detail',
    data,
  };
};

/** 查看控价详情 */
export const basicGoodsPriceControlDetailById = (
  platformDistributionSpuId: string,
): YTRequest<CommonRecord> => {
  return {
    url: '/basic/goods/price/control/detail/by/id',
    data: {
      platformDistributionSpuId,
    },
    method: 'GET',
  };
};

/** 查看控价详情-V2 通过商品id查询 */
export const basicGoodsPriceControlDetailByIdV2 = (
  goodsSpuId: string,
): YTRequest<CommonRecord> => {
  return {
    url: `/basic/goods/price/control/detail/by/goods/${goodsSpuId}`,
    method: 'GET',
  };
};

/** 控价设置 */
export const basicGoodsPriceControlSetting = (
  data: CommonRecord,
): YTRequest<boolean> => {
  return {
    url: '/basic/goods/price/control/setting',
    data,
  };
};

/** 批量清除控价 */
export const basicGoodsPriceControlBatchDeleteControl = (data: {
  ids: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/goods/price/control/batch/delete/control',
    data,
  };
};

/**根据规格id获取商品分销价 */
export const basicGoodsListSkuPrice = (
  data?: BasicGoodsListSkuPriceParams,
): YTRequest<BasicGoodsListSkuPriceDTO> => {
  return {
    url: '/basic/goods/list/sku/price',
    data,
  };
};

/**商品下拉table及弹窗的spu接口 */
export const basicGoodsSpuSelectInputMore = (data?: {
  commonQuery?: string;
  page: number;
  size: number;
}): YTRequest<BasicGoodsSkuSelectInputMoreVO[]> => {
  return {
    url: `/basic/goods/spu/select/input/more`,
    data,
  };
};

/**商品下拉table及弹窗的sku接口 */
export const basicGoodsSkuSelectInputMore = (data?: {
  commonQuery?: string;
  page: number;
  size: number;
}): YTRequest<BasicGoodsSkuSelectInputMoreVO[]> => {
  return {
    url: `/basic/goods/sku/select/input/more`,
    data,
  };
};

/**Sku分页列表查询 */
export const basicGoodsPageSkuList = (
  data?: BasicGoodsListQueryParams,
): YTRequest<BasicGoodsPageSkuDTO[]> => {
  return {
    url: `${basicGoodsPageSkuUrl}`,
    data,
  };
};

/** spu分页列表查询 */
export const basicGoodsPageSpuList = (
  data?: BasicGoodsListQueryParams,
): YTRequest<BasicGoodsPageSkuDTO[]> => {
  return {
    url: `${basicGoodsPageSpuUrl}`,
    data,
  };
};

/**批量获取组合品下子商品信息 */
export const basicGoodsCombinationDetailByIds = (
  data: BasicGoodsCombinationDetailByIdsParams,
): YTRequest<BasicGoodsCombinationDetailByIdsDTO[]> => {
  return {
    url: '/basic/goods/combination/detail/by/ids',
    data,
  };
};

/** 开启商品库存同步 */
export const basicGoodsOpenSyncStock = (data: {
  skuIdList: string[];
}): YTRequest<boolean> => {
  return {
    url: `/basic/goods/open/sync/stock`,
    data,
  };
};

/** 关闭商品库存同步 */
export const basicGoodsCloseSyncStock = (data: {
  skuIdList: string[];
}): YTRequest<boolean> => {
  return {
    url: `/basic/goods/close/sync/stock`,
    data,
  };
};

/** 批量设置1~5级分销价 */
export const basicGoodsDistributionLevelPriceAddOrUpdate = (data: {
  id?: string;
  extensionRule: string;
  type?: number;
}): YTRequest<boolean> => {
  return {
    url: '/basic/goods/distribution/level/price/addOrUpdate',
    data,
  };
};

/** 获取1~5级分销价 */
export const basicGoodsDistributionLevelPriceFindOne = (data: {
  type?: number;
}): YTRequest<BasicGoodsDistributionLevelPriceFindOneDTO> => {
  return {
    url: `/basic/goods/distribution/level/price/find/one/${data.type}`,
    method: 'GET',
  };
};

/**
 * 商品导入
 */
export const basicGoodsGoodsImport = (data: {
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
  fileType?: number;
  addType?: number;
  distributionType?: DistributionTypeEnum;
  type?: GoodsCombineType;
  importNullDataFilterOrCover?: number;
}): YTRequest<CommonRecord> => {
  return {
    url: `/basic/goods/goods/import`,
    data,
  };
};

/** 组合商品导入 */
export const basicGoodsCombinationImport = (data: {
  fileName?: string;
  fileUrl?: string;
  // 1:自有 2:分销
  distributionType?: number;
  fileType?: ImportFileTypeEnum;
  importNullDataFilterOrCover?: number;
}): YTRequest<CommonRecord> => {
  return {
    url: `/basic/goods/combination/import`,
    data,
  };
};

/** 导入多供应商 */
export const basicGoodsMultiSupplierImport = (data: {
  fileName?: string;
  fileUrl?: string;
}): YTRequest<CommonRecord> => {
  return {
    url: `/basic/goods/sku/import/supplier/info`,
    data,
  };
};

/**
 * 获取组合商品导入模板url
 */
export const basicGoodsCombinationImportTemplateDownload = (data: {
  distributionType: DistributionTypeEnum;
}): YTRequest<string> => {
  return {
    url: `/basic/goods/combination/import/template/download`,
    data,
  };
};

/** 查询商品配置 */
export const basicGoodsChangeConfigSelect =
  (): YTRequest<GoodsChangeConfigUpdateParams> => ({
    url: `/basic/goods/change/config/select`,
    method: 'GET',
  });

/** 修改商品配置 */
export const basicGoodsChangeConfigUpdate = (
  data: GoodsChangeConfigUpdateParams,
): YTRequest<string> => ({
  url: '/basic/goods/change/config/update',
  data,
});

export const basicGoodsChangeConfigSyncSaveUpdate = (data?: {
  goodsChangeConfigVO?: GoodsChangeConfigUpdateParams;
  goodsSyncConfigRequest: GoodsChangeSyncConfigByTypeDTO;
}): YTRequest<string> => ({
  url: '/basic/goods/change/config/sync/save/update',
  data,
});

/** 商品同步配置根据类型查询 */
export const basicGoodsChangeConfigSyncQueryConfigByType = (
  type: GoodsInfoSyncConfigType,
): YTRequest<GoodsChangeSyncConfigByTypeDTO> => ({
  url: `/basic/goods/change/config/sync/query/config/by/type/${type}`,
  method: 'GET',
});

/** 根据类型修改或保存商品同步配置 */
export const basicGoodsChangeConfigSyncSaveOrUpdate = (
  data: GoodsChangeSyncConfigByTypeDTO,
): YTRequest<string> => ({
  url: '/basic/goods/change/config/sync/save/or/update',
  data,
});

/** 导入商品模版下载 返回oss 链接 */
export const basicGoodsImportEditTemplateDownload = (data: {
  queryType: number;
  enableTaxRateManagement?: boolean;
}): YTRequest<string> => ({
  url: '/basic/goods/import/template/download',
  data,
});

/** 标品查询更新记录 */
export const basicSpuReferencePageUrl =
  '/basic/spu/reference/books/update/record/query';

/** 标品查询选中更新/选中引用 */
export const basicSpuReferencePageUpdateChange = (
  data: CommonRecord,
): YTRequest<string> => ({
  url: '/basic/spu/reference/books/update/record/do/change',
  data,
});

/** 批量更新价格商品纬度 */
export const basicGoodsModifyMaterialPrice = (
  data: CommonRecord,
): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/goods/modify/material/price',
  data,
});

/** 批量更新spu分销价 */
export const basicGoodsModifyMaterialGradePrice = (
  data: CommonRecord,
): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/goods/modify/material/price/sku',
  data,
});

/** 批量修改固定成本价 */
export const basicGoodBatchUpdateReferenceCost = (
  data: BasicGoodBatchUpdateReferenceCostParams,
): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/goods/batch/update/reference/cost',
  data,
});

/** 批量修改基本信息 */
export const basicGoodsBatchModifyBaseData = (
  data: BasicModifyBaseInfoParams,
): YTRequest<string> => ({
  url: '/basic/goods/batch/modify/base/data',
  data,
});

/** 批量添加商品名称前后缀弹窗 */
export const basicGoodsBatchModifyGoodsName = (
  data: BasicBatchModifyGoodsNameParams,
): YTRequest<boolean> => ({
  url: '/basic/goods/batch/modify/goods/name',
  data,
});

/** 批量修改商品品牌弹窗 */
export const basicGoodsBatchUpdateBrand = (
  data: BasicGoodsBatchUpdateBrandParams,
): YTRequest<boolean> => ({
  url: '/basic/goods/batch/update/brand',
  data,
});

/** 批量修改商品出版社弹窗 */
export const basicGoodsBatchUpdatePublisher = (
  data: BasicGoodsBatchUpdatePressParams,
): YTRequest<boolean> => ({
  url: '/basic/goods/batch/update/publisher',
  data,
});

/** 根据商品名称查询是否包含图书名称 */
export const basicGoodsContainBooksName = (
  data: CommonRecord,
): YTRequest<string> => ({
  url: '/basic/books/query/goods/contain/books/name',
  data,
});

/** 批量设置1-5级分销价 sku */
export const basicGoodsModifyMaterialGradePriceSku = (
  data: CommonRecord,
): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/goods/modify/material/grade/price/sku',
  data,
});

/** 批量设置1-5价格商品纬度 */
export const basicGoodsModifyOneToFourMaterialPrice = (
  data: CommonRecord,
): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/goods/modify/material/grade/price',
  data,
});

/** 批量修改商品标签 */
export const basicGoodsBatchUpdateTag = (data: {
  goodsIdList: string[];
  tagIdList: string[];
  operateType: number;
}): YTRequest<boolean> => ({
  url: '/basic/goods/batch/update/tag',
  data,
});

/** 获取匹配的平台铺货资料集合 */
export const basicGoodsGetListMatchSkuByGoodsId = (
  id: string,
): YTRequest<string[]> => ({
  url: `/basic/goods/get/list/match/sku/by/goods/${id}`,
  method: 'GET',
});

/** 获取匹配的平台铺货资料集合和店铺商品绑定的规格 */
export const basicGoodsGetSkuMatchDataSkuByGoodsId = (
  id: string,
): YTRequest<SkuNoChangeMatchOtherVO> => ({
  url: `/basic/goods/get/sku/match/data/by/goods/${id}`,
  method: 'GET',
});

/** 商品同步配置根据类型保存或者修改 */
export const basicGoodsBatchSyncGoodsInfoByConfig = (
  data: GoodsChangeConfigSyncSaveOrUpdateParams,
): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/goods/batch/sync/goods/info/by/config',
  data,
});

/** SKUIDList 获取 基础分销价 标准售价、固定成本价、最低售价、定价 */
export const basicGoodsSkuPrice = (data: {
  ids: string;
}): YTRequest<SkuPriceList[]> => ({
  url: '/basic/goods/sku/price',
  data,
});

/***修改单行商品信息 */
export const basicGoodsUpdateSingleRowGoodsInfo = (
  data: Partial<BasicGoodsPageSkuDTO> & {
    id?: string;
    goodsId?: string;
    goodsSkuId?: string;
  },
): YTRequest<string> => ({
  url: '/basic/goods/modify/goods/line',
  data,
});

/**组合商品主表的分仓明细 */
export const basicGoodsCombinationStock = (
  data?: BasicGoodsCombinationStockParams,
): YTRequest<BasicGoodsCombinationStockVO[]> => ({
  url: '/basic/goods/combination/stock',
  data,
});

/**组合商品明细表的分仓明细 */
export const basicGoodsCombinationDetailStock = (
  data?: BasicGoodsCombinationStockParams,
): YTRequest<BasicGoodsCombinationStockVO[]> => ({
  url: '/basic/goods/combination/detail/stock',
  data,
});

/**同步平台商品图片 */
export const basicItemSyncImage = (
  data?: CommonRecord,
): YTRequest<BasicGoodsCombinationStockVO[]> => ({
  url: '/basic/item/sync/image',
  data,
});

/**查询同步平台商品进度 */
export const basicItemSyncImageTask = (
  taskId: string,
): YTRequest<{
  task: DistributionPriceConfigSpecialAddDistributionResponse;
}> => ({
  url: `/basic/item/sync/image/task/${taskId}`,
  method: 'GET',
});

/** 批量修改价格校验 */
export const basicGoodsBatchUpdatePriceCheck = (
  data?: BasicGoodsBatchUpdatePriceCheckParams,
): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/goods/batch/update/price/check',
  data,
});

/** 商品同步配置根据类型保存或者修改 */
export const basicGoodsBatchChangeAutoCalc = (data: {
  fieldList: string[];
  spuIdList: string[];
  queryJson: any;
}): YTRequest<any> => ({
  url: '/basic/goods/update/com/goods/value/source/is/detail',
  data,
});

/**
 * 通过规格编码查询指定商品的 sku
 */
export const basicGoodsGetSkuBySkyNo = (data: {
  goodsId: string;
  goodsSkuNo: string;
}): YTRequest<
  GoodsSkuDetailVO & {
    costPrice?: string;
    quantityNo?: string;
  }
> => ({
  url: '/basic/goods/get/sku/by/sku/query',
  data,
});
