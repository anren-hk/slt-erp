import type { YTRequest } from '@slt/net';
import type {
  BasicBrandSaveQuery,
  BrandQuery,
  BrandVO,
} from './brand.interface';
import type { CommonTableResultVO } from '../common.types';

/** 查询租户的商品品牌信息*/
export const basicBrandListTenantBrand = (
  data?: BrandQuery,
): YTRequest<CommonTableResultVO<BrandVO>> => {
  return {
    url: '/basic/brand/list/tenant/brand',
    data,
  };
};

/** 分享对账单的商品品牌信息*/
export const basicAnonBrandList = (
  data?: BrandQuery,
): YTRequest<CommonTableResultVO<BrandVO>> => {
  return {
    url: '/basic/anon/brand/list',
    data,
  };
};

/** 删除品牌信息 */
export const basicBrandBatchDelete = (data: {
  ids: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/brand/batch/delete',
    data,
  };
};

/** 品牌新增和修改 */
export const basicBrandSave = (
  data: BasicBrandSaveQuery,
): YTRequest<boolean> => {
  return {
    url: '/basic/brand/save',
    data,
  };
};
