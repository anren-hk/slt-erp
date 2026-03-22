import type { TreeDataNodeWithParents } from '@slt/base-ui';
import type { YTRequest } from '@slt/net';
import type { CommonRecord } from '@slt/base-utils';
import type { BatchOperationResultVO } from '../../common.types';
import type {
  BasicFinanceProjectCategoryCreateParams,
  BasicFinanceProjectCategoryUpdateParams,
  BasicFinanceProjectCreateParams,
  BasicFinanceProjectUpdateParams,
  FinanceProjectQueryDTO,
} from './project.type';

/** 项目查询 */
export const basicFinanceProjectPageQueryUrl =
  '/basic/finance/project/page/query';

/** 项目创建 */
export const basicFinanceProjectCreate = (
  data: BasicFinanceProjectCreateParams,
): YTRequest<boolean> => ({
  url: '/basic/finance/project/create',
  data,
});

/** 项目更新 */
export const basicFinanceProjectUpdate = (
  data: BasicFinanceProjectUpdateParams,
): YTRequest<boolean> => ({
  url: '/basic/finance/project/update',
  data,
});

/** 项目启用 */
export const basicFinanceProjectBatchEnable = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/finance/project/batch/enable',
  data,
});

/** 项目禁用 */
export const basicFinanceProjectBatchDisable = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/finance/project/batch/disable',
  data,
});

/** 项目删除 */
export const basicFinanceProjectBatchDelete = (data: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => ({
  url: '/basic/finance/project/batch/delete',
  data,
});

/** 项目单个删除 */
export const basicFinanceProjectDelete = (data: {
  id: string;
}): YTRequest<boolean> => ({
  url: '/basic/finance/project/delete',
  data,
});

/** 项目单个查询 */
export const basicFinanceProjectQuery = (data: {
  id: number | string;
}): YTRequest<FinanceProjectQueryDTO> => ({
  url: '/basic/finance/project/query',
  data,
});

/** 项目分类树 */
export const basicFinanceProjectCategoryQueryTree = (data: {
  projectCategoryType: number;
  searchInputTree?: boolean;
}): YTRequest<Array<TreeDataNodeWithParents>> => ({
  url: '/basic/finance/project/category/query/tree',
  data,
});

/** 项目分类树创建 */
export const basicFinanceProjectCategoryCreate = (
  data: BasicFinanceProjectCategoryCreateParams,
): YTRequest<boolean> => ({
  url: '/basic/finance/project/category/create',
  data,
});

/** 项目分类树更新 */
export const basicFinanceProjectCategoryUpdate = (
  data: BasicFinanceProjectCategoryUpdateParams,
): YTRequest<boolean> => ({
  url: '/basic/finance/project/category/update',
  data,
});

/** 项目分类树删除 */
export const basicFinanceProjectCategoryDelete = (data: {
  id: number;
}): YTRequest<boolean> => ({
  url: '/basic/finance/project/category/delete',
  data,
});

/** 项目下拉 */
export const basicFinanceProjectSelectInput = (data: {
  enable?: boolean;
  projectType?: number;
  searchKey?: string;
}): YTRequest<Array<CommonRecord>> => ({
  url: '/basic/finance/project/select/input',
  data,
});

/** 新增编辑校验 */
export const basicFinanceProjectCreateOrUpdateCheck = (data: {
  id?: string;
  projectNo: string;
  projectName: string;
}): YTRequest<string> => ({
  url: '/basic/finance/project/create/or/update/check',
  data,
});
