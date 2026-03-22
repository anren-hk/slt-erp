import type { CommonRecord } from '@slt/base-utils';

export type FinanceStatementTenantCreateParams = {
  /** 创建类型：1-按条件创建 2-按查询条件创建 */
  createType: number;
  /** 对账页面勾选的单据id */
  financeContrastBillIds: string[];
  /** 对账页面的查询条件 */
  query: CommonRecord;
};

export type FinanceStatementQueryOverlapParams = {
  /** 客户id */
  customerId: string;
  /** 开始时间 */
  startTime: string;
  /** 结束时间 */
  endTime: string;
};
