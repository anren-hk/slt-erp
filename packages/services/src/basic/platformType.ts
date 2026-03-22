import type { YTRequest } from '@slt/net';
import { net } from '@slt/net';
import type {
  AddPlatformTypeParams,
  PlatformTypeDetail,
  PlatformTypeManagementListDTO,
  PlatformTypeManagementListParams,
} from './platformType.interface';
import type { CommonRecord } from '@slt/base-utils';

export const platformTypeManagementListApi = '/basic/platform/type/list/page';

export const platformTypeManagementList = (
  data: PlatformTypeManagementListParams,
): YTRequest<PlatformTypeManagementListDTO> => {
  return {
    url: platformTypeManagementListApi,
    data,
  };
};

/**平台类型、对接类型枚举 */
export const queryPlatformTypeEnum = () =>
  net.fetch({
    url: '/basic/platform/type/enums/select/input',
  });

/**新增平台类型*/
export const addPlatformType = (data: AddPlatformTypeParams) =>
  net.fetch({
    url: '/basic/platform/type/save',
    data,
  });

/*编辑平台类型*/
export const editPlatformType = (data: AddPlatformTypeParams) =>
  net.fetch({
    url: '/basic/platform/type/update',
    data,
  });

/*获取平台类型详情*/
export const queryPlatformTypeDetail = (data: { id: string }) =>
  net.fetch<PlatformTypeDetail>({
    url: '/basic/platform/type/get',
    data,
  });

/*启用禁用平台类型*/
export const enablePlatformType = (data: { id: string; enable: number }) =>
  net.fetch({
    url: '/basic/platform/type/simple/update',
    data,
  });

/**平台类型枚举 */
export const basicQueryPlatformList = () =>
  net.fetch({
    url: '/basic/platform/type/select/input',
  });

/** 平台类型查询 */
export const basicPlatformTypeSelectInput = (
  data: CommonRecord,
): YTRequest<CommonRecord> => {
  return {
    url: '/basic/platform/type/select/input',
    data,
  };
};

/*获取平台代码映射查询 */
export const basicQueryPlatformTypeList = (data: {
  page: number;
  pageSize: number;
}): YTRequest<PlatformTypeManagementListDTO> => {
  return {
    url: platformTypeManagementListApi,
    data,
  };
};
