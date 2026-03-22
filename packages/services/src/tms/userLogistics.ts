import type { YTRequest } from '@slt/net';
import type { RawValue } from '@slt/utils';
import type {
  AddUserLogisticsParams,
  AddUserLogisticsWaybillProps,
  NetSiteDTO,
  QueryDefinedTemplateSelectListParams,
  QueryNetSiteListParams,
  UserLogisticsSelectListDTO,
} from './userLogistics.interface';

/**用户物流列表 */
export const tmsUserLogisticsListApi = '/tms/user/logistics/list/by/page';

/**启用、禁用 */
export const tmsOnEnableUserLogistics = (data: {
  id: string;
  enable: boolean;
}): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/enable',
    data,
  };
};

/**批量启用、禁用 */
export const tmsBatchOnEnableUserLogistics = (data: {
  id: RawValue[];
  enable: boolean;
}): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/batch/update/enable',
    data,
  };
};

/**新增用户物流 */
export const tmsAddUserLogistics = (
  data: AddUserLogisticsParams,
): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/add',
    data,
  };
};

/**编辑用户物流 */
export const tmsEditUserLogistics = (
  data: AddUserLogisticsParams,
): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/update',
    data,
  };
};

/**查询用户物流详情 */
export const tmsQueryUserLogisticsDetail = (id: string): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/query',
    data: { id },
  };
};

/**物流公司 */
export const tmsUserLogisticsSearchInputMore = (data: {
  searchKey: string;
}): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/search/input/more',
    data,
  };
};

/**=================电子面单列表 */
/**查询电子面单列表 */
export const tmsQueryUserLogisticsWaybill = (
  userLogisticsId: string,
): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/waybill/list',
    data: { userLogisticsId },
  };
};

/**新增电子面单 */
export const tmsAddUserLogisticsWaybill = (
  data: AddUserLogisticsWaybillProps,
): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/waybill/add',
    data,
  };
};

/**编辑电子面单 */
export const tmsEditUserLogisticsWaybill = (
  data: AddUserLogisticsWaybillProps,
): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/waybill/update',
    data,
  };
};

/**电子面单启用 禁用 */
export const tmsEnableUserLogisticsWaybill = (data: {
  id: string;
  enable: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/tms/user/logistics/waybill/enable',
    data,
  };
};

/**电子面单详情 */
export const tmsQueryUserLogisticsWaybillDetail = (
  id: string,
): YTRequest<any> => {
  return {
    url: '/tms/user/logistics/waybill/query',
    data: { id },
  };
};

/**快递-下拉框数据源 */
export const tmsUserLogisticsSelectList = (data?: {
  searchKey?: string;
}): YTRequest<UserLogisticsSelectListDTO[]> => {
  return {
    url: '/tms/user/logistics/select/input',
    data,
  };
};

/**打印自定义模板下拉数据源 */
export const tmsDefinedTemplateSelectList = (
  data: QueryDefinedTemplateSelectListParams,
): YTRequest<any> => {
  return {
    url: '/tms/logistics/user/defined/template/select/input',
    data,
  };
};

/**网点列表 */
export const tmsQueryNetSiteList = (
  data: QueryNetSiteListParams,
): YTRequest<NetSiteDTO[]> => {
  return {
    url: '/tms/user/logistics/waybill/platform/netsite/list',
    data,
  };
};
