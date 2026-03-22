import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import type {
  BasicTagBatchEnableParams,
  BasicTagCustomerManageUpdateTagsParams,
  BasicTagListEnableParams,
  BasicTagListIgnoreTenantQueryParams,
  BasicTagSaveParams,
  BasicTagVO,
} from './tag.interface';

/** 分页查询全部标签信息 */
export const basicTagListByPageUrl = '/basic/tag/list/by/page';

/** 查询租户的标签信息(区分租户id 标签类型必填) */
export const basicTagListTenantTag = (
  params: BasicTagSaveParams,
): YTRequest<{ list: BasicTagVO[] }> => {
  return {
    url: '/basic/tag/list/tenant/tag',
    data: params,
  };
};

/** 分享对账单的商品标签信息 */
export const basicAnonTagListEnable = (
  params: BasicTagSaveParams,
): YTRequest<{ list: any[] }> => {
  return {
    url: '/basic/anon/tag/list/enable',
    data: params,
  };
};

/** 新增/更新 标签 */
export const basicTagSave = (
  params: BasicTagSaveParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/tag/save',
    data: params,
  };
};

/** 批量删除标签 */
export const basicTagBatchDelete = (data: {
  ids: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/tag/batch/delete',
    data,
  };
};

/** 删除标签 */
export const basicTagDelete = (id: string): YTRequest<any> => {
  return {
    url: '/basic/tag/delete',
    data: {
      id,
    },
  };
};

/** 标签批量更新启用状态 */
export const basicTagBatchEnable = (
  data: BasicTagBatchEnableParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/tag/batch/enable',
    data,
  };
};

/** 获取标签信息 */
export const basicTagSelect = (data: {
  id: string;
}): YTRequest<CommonRecord> => {
  return {
    url: '/basic/tag/select',
    data,
    method: 'GET',
  };
};

/** 列表全部标签 */
export const basicTagListAll = (): YTRequest<CommonRecord[]> => {
  return {
    url: '/basic/tag/list/all',
    method: 'GET',
  };
};

/** 已启用标签下拉 */
export const basicTagListEnable = (
  params: BasicTagListEnableParams,
): YTRequest<{ key: string; value: string }[]> => {
  return {
    url: '/basic/tag/list/enable',
    data: params,
  };
};

/** 标签下拉 - 不区分租户 */
export const basicTagListIgnoreTenantQuery = (
  params: BasicTagListIgnoreTenantQueryParams,
): YTRequest<{ key: string; value: string }[]> => {
  return {
    url: '/basic/tag/list/ignore/tenant/query',
    data: params,
  };
};

/** 客户批量操作标签 */
export const basicTagCustomerManageUpdateTags = (
  data: BasicTagCustomerManageUpdateTagsParams,
): YTRequest<boolean> => ({
  url: '/basic/tag/customer/manage/update/tags',
  data,
});
