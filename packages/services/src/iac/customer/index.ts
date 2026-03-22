import type { YTRequest } from '@slt/net';

/** 客户管理-根据用户名模糊查询-只查可登录职员 */
export const customerManageUserLoginLikeName = (params: {
  searchKey?: string;
  tenantId: string | number;
}): YTRequest<any> => {
  return {
    url: '/iac/user/login/like/name',
    data: params,
  };
};

/** 客户管理-boss职员申请免密登录 */
export const customerManageUserApplyFreeLogin = (params: {
  erpTenantId: string | number;
  erpUserId: string | number;
}): YTRequest<any> => {
  return {
    url: '/iac/boss/apply/free/login',
    data: params,
  };
};

/** erp-ERP职员审核免密登录 */
export const erpCheckFreeLogin = (params: {
  applyId: string | number | null;
  checked: boolean;
}): YTRequest<any> => {
  return {
    url: '/iac/erp/check/free/login',
    data: params,
  };
};

/** 客户管理-boss职员免密登录 */
export const customerManageFreeLogin = (params: {
  erpTenantId: string | number | null;
  applyId: string | number | null;
}): YTRequest<any> => {
  return {
    url: '/iac/anon/boss/free/login',
    data: params,
  };
};

/** 客户管理-boss职员免密登录检查 */
export const customerManageFreeLoginCheck = (params: {
  erpTenantId: string | number | null;
}): YTRequest<{ erpUrl?: string; applyId?: string | number }> => {
  return {
    url: '/iac/anon/boss/free/login/pre/check',
    data: params,
  };
};
