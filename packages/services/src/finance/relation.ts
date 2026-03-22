import type { YTRequest } from '@slt/net';
import type { CommonRecord } from 'packages/base-utils/src';
import type { CommonTableResultVO } from '../common.types';

export type CategoryRelationListDTO = {
  categoryId: string;
  /** 利润表项目名称
   */
  categoryName: string;
  /** 类目编号 */
  categoryNo: string;
  /** 账单项目名称
   */
  platformCategoryName: string;
  /** 平台科目id
   */
  platformCategoryId: string;
  /** 绑定方式名称
   */
  bindTypeName?: string;

  bindId?: number;
};

type CategoryRelationBindDTO = {
  bindId?: number;
  bindIdList?: number[];
  /** 绑定方式名称
   */
  bindTypeName?: string;
  /** 费用项目名称 */
  categoryName?: string;
  /** 费用项目ID
   */
  categoryId?: string;
  /** 平台费用科目名称
   */
  platformCategoryName?: string;
  /** 平台费用科目ID
   */
  platformCategoryId?: number | string;
};

interface FailProject {
  projectName: string;
  platformName: string;
  failReason: string;
}

export type CategoryRelationAutoBindDTO = {
  successCount: number;
  failCount: number;
  failProjects: FailProject[];
};

/** 查询费用项目关联列表 */
export const stockPlatformCategoryRelationList = (data?: {
  platformType: number;
  categoryPlatformType: number;
}): YTRequest<CommonTableResultVO<CategoryRelationListDTO>> => {
  return {
    url: '/stock/category/relation/list',
    data,
  };
};

/** 绑定费用项目与平台科目 */
export const stockPlatformCategoryRelationBind = (
  data?: CategoryRelationBindDTO,
): YTRequest<CommonRecord> => {
  return {
    url: '/stock/category/relation/bind',
    data,
  };
};

/** 更新绑定费用项目与平台科目 */
export const stockPlatformCategoryRelationUpdateBind = (
  data?: CategoryRelationBindDTO,
): YTRequest<CommonRecord> => {
  return {
    url: '/stock/category/relation/update/bind',
    data,
  };
};

/** 解绑费用项目与平台科目 */
export const stockPlatformCategoryRelationUnBind = (
  data?: CategoryRelationBindDTO,
): YTRequest<CommonRecord> => {
  return {
    url: '/stock/category/relation/unBind',
    data,
  };
};

/** 批量解绑费用项目与平台科目 */
export const stockPlatformCategoryRelationBatchUnBind = (
  data?: CategoryRelationBindDTO,
): YTRequest<CommonRecord> => {
  return {
    url: '/stock/category/relation/batch/unBind',
    data,
  };
};

/** 自动绑定费用项目与平台科目 */
export const stockPlatformCategoryRelationAutoBind =
  (): YTRequest<CategoryRelationAutoBindDTO> => {
    return {
      url: '/stock/category/relation/auto/bind',
    };
  };
