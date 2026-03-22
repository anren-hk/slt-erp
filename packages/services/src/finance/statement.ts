import type { YTRequest } from '@slt/net';
import type {
  FinanceStatementQueryOverlapParams,
  FinanceStatementTenantCreateParams,
} from './statement.interface';

/** 客户对账-创建对账单，获取taskId */
export const financeStatementCustomerCreate = (
  data: FinanceStatementTenantCreateParams,
): YTRequest<{
  taskId?: string;
  statementId?: string;
}> => {
  return {
    url: '/stock/statement/customer/create',
    data,
  };
};

/** 供应商对账-创建对账单，获取taskId */
export const financeStatementSupplierCreate = (
  data: FinanceStatementTenantCreateParams,
): YTRequest<{
  taskId?: string;
  statementId?: string;
}> => {
  return {
    url: '/stock/statement/supplier/create',
    data,
  };
};

/** 查询对账时间范围重叠的对账单 */
export const financeStatementQueryOverlap = (
  data: FinanceStatementQueryOverlapParams,
): YTRequest<string[]> => {
  return {
    url: '/stock/statement/query/overlap',
    data,
  };
};

/** 通过id查询对账单 */
export const financeStatementQueryById = (id: string): YTRequest<string[]> => {
  return {
    url: `/stock/statement/query/${id}`,
    method: 'GET',
  };
};
