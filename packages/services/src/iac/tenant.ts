import type { YTRequest } from '@slt/net';
import type {
  RequestIacTenantUpdateParams,
  TenantDTO,
} from './tenant.interface';

// /iac/tenant/get
export const iacTenantGet = (): YTRequest<TenantDTO> => ({
  url: '/iac/tenant/get',
});

export const iacTenantQueryName = (params: {
  searchKey?: string;
}): YTRequest<TenantDTO> => ({
  url: '/iac/tenant/query/name',
  data: params,
});

export const iacTenantUserLikeName = (params: {
  searchKey?: string;
  tenantId: string;
}) => ({
  url: '/iac/tenant/user/like/name',
  data: params,
});

/** 租户（企业）信息，数据更新 */
export const iacTenantUpdate = (
  data: RequestIacTenantUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/iac/tenant/update',
    data,
  };
};

export const iacTenantQuerNnamePrinting = (
  data: any = {},
): YTRequest<{
  key: string;
  value: string;
}> => {
  return {
    url: '/iac/tenant/query/name/printing',
    data,
  };
};

/** 查询是否开启税率 */
export const iacTenantTaxRateQuery = (): YTRequest<boolean> => {
  return {
    url: '/iac/tenant/tax/rate/query',
    data: {},
  };
};

/** 设置是否开启税率 */
export const iacTenantTaxRateSet = (data: {
  openTaxRate: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/iac/tenant/tax/rate/set',
    data,
  };
};
