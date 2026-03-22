import { type YTRequest } from '@slt/net';
import type {
  BusinessConfigGetDTO,
  BusinessConfigUpdateParams,
  OmsBusinessConfigBatchUpdateParams,
  OmsBusinessConfigTenantGetDTO,
} from './business.interface';

export const omsBusinessConfigGet = (data?: {
  group: number;
}): YTRequest<BusinessConfigGetDTO> => {
  return {
    url: '/oms/business/config/get',
    data,
  };
};

export const omsBusinessConfigUpdate = (
  data?: BusinessConfigUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/business/config/update',
    data,
  };
};

/** 查询指定租户配置 */
export const omsBusinessConfigTenantGet = (data?: {
  group: number;
  tenantId: string;
}): YTRequest<OmsBusinessConfigTenantGetDTO> => {
  return {
    url: '/oms/business/config/tenant/get',
    data,
  };
};

/** 指定租户更新配置 */
export const omsBusinessConfigBatchUpdate = (
  data?: OmsBusinessConfigBatchUpdateParams[],
): YTRequest<boolean> => {
  return {
    url: '/oms/business/config/batch/update',
    data,
  };
};

/**删除公式配置 */
export const omsBusinessConfigDeleteFormula = (
  id: string,
): YTRequest<boolean> => {
  return {
    url: `/oms/business/config/delete/formula/${id}`,
  };
};
