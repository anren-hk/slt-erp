import type { YTRequest } from '@slt/net';
import type {
  RequestCustomerAuthenticationApplySubmitParams,
  RequestCustomerAuthenticationAuditConfirm,
  RequestCustomerAuthenticationAuditPage,
  RequestCustomerAuthenticationAuditUpdate,
  RequestCustomerAuthenticationDetailQuery,
  ResponseCustomerAuthenticationApplyQueryData,
  ResponseCustomerAuthenticationAuditPage,
  ResponseCustomerAuthenticationAuditQuery,
  ResponseCustomerAuthenticationDetailQuery,
  ResponseCustomerAuthenticationInfoData,
} from './enterprise.type';

/** --------------------erp企业信息---------------------- */
/** 企业认证信息查询 */
export const bossCustomerAuthenticationInfo =
  (): YTRequest<ResponseCustomerAuthenticationInfoData> => {
    return {
      url: '/boss/customer/authentication/info',
    };
  };

/** 认证，数据获取 */
export const bossCustomerAuthenticationApplyQuery = (data: {
  /** 认证id */
  id: string;
  /** 认证状态 */
  authStatus: number;
  /** 认证类型 */
  authType: number;
}): YTRequest<ResponseCustomerAuthenticationApplyQueryData> => {
  return {
    url: '/boss/customer/authentication/apply/query',
    data,
  };
};

/** 认证，数据修改 */
export const bossCustomerAuthenticationApplySubmit = (
  data: RequestCustomerAuthenticationApplySubmitParams,
): YTRequest<boolean> => {
  return {
    url: '/boss/customer/authentication/apply/submit',
    data,
  };
};

/** --------------------客户运营-客户认证---------------------- */
/** 认证审核分页查询 */

export const bossCustomerAuthenticationAuditPage = (
  data?: RequestCustomerAuthenticationAuditPage,
): YTRequest<ResponseCustomerAuthenticationAuditPage> => {
  return {
    url: '/boss/customer/authentication/audit/page',
    data,
  };
};
/** 认证编辑回显（根据认证id查询认证审核信息） */
export const bossCustomerAuthenticationAuditQuery = (
  data: {
    /** 认证id */
    id: string;
  },
  hideErrorTips = false,
): YTRequest<ResponseCustomerAuthenticationAuditQuery> => {
  return {
    url: '/boss/customer/authentication/audit/query',
    data,
    hideErrorTips,
  };
};
/** 认证编辑 */
export const bossCustomerAuthenticationAuditUpdate = (
  data: RequestCustomerAuthenticationAuditUpdate,
): YTRequest<boolean> => {
  return {
    url: '/boss/customer/authentication/audit/update',
    data,
  };
};
/** 认证审核 */
export const bossCustomerAuthenticationAuditConfirm = (
  data: RequestCustomerAuthenticationAuditConfirm,
): YTRequest<boolean> => {
  return {
    url: '/boss/customer/authentication/audit/confirm',
    data,
  };
};
/** 根据认证id查询认证详情 */
export const bossCustomerAuthenticationDetailQuery = (
  data: RequestCustomerAuthenticationDetailQuery,
): YTRequest<ResponseCustomerAuthenticationDetailQuery> => {
  return {
    url: '/boss/customer/authentication/detail/query',
    data,
  };
};
