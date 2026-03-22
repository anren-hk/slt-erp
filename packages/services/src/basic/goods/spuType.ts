import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';

/** 商品类型分页列表 */
export const basicGoodsSpuTypeListByPageUrl =
  '/basic/goods/spu/type/list/by/page';

/** 企业自有商品 - 商品类型列表下拉 */
export const goodsMgmtSpuTypeListByPageUrl = (data: {
  searchKey?: string;
}): YTRequest<any> => {
  return {
    url: basicGoodsSpuTypeListByPageUrl,
    data,
  };
};

/** 新增或修改类型名称 */
export const basicGoodsSpuTypeSave = (data: {
  id?: number;
  name: string;
}): YTRequest<boolean> => ({
  url: '/basic/goods/spu/type/save',
  data,
});

/** 批量删除 */
export const basicGoodsSpuTypeBatchDelete = (data: {
  ids: string;
}): YTRequest<boolean> => ({
  url: '/basic/goods/spu/type/batch/delete',
  data,
});

/** 批量更新启用状态 */
export const basicGoodsSpuTypeBatchEnable = (data: {
  isEnable: number;
  ids: string;
}): YTRequest<boolean> => ({
  url: '/basic/goods/spu/type/batch/enable',
  data,
});

/** 获取类型信息 */
export const basicGoodsSpuTypeSelect = (data: {
  id: number;
}): YTRequest<CommonRecord> => ({
  url: '/basic/goods/spu/type/select',
  data,
  method: 'GET',
});

/** 获取头部tab */
export const basicGoodsSpuTypeListAllEnable = (): YTRequest<
  Array<{ key: string; value: string }>
> => ({
  url: '/basic/goods/spu/type/list/all/enable',
  method: 'GET',
});

export const basicGoodsSpuTypeListAll = (): YTRequest<
  Array<{ key: string; value: string; extra: string }>
> => ({
  url: '/basic/goods/spu/type/list/all',
  method: 'GET',
});
