import type { RequestBasicReconciliationQueryData } from '@slt/services';
import type { Dayjs } from 'dayjs';

/** 账款汇总操作分类 */
export enum EOperation {
  '应收明细' = 1,
  '预收明细' = 2,
  '应付明细' = 3,
  '预付明细' = 4,
}

/** 状态过滤 */
export enum EStatusFilter {
  '停用' = 0,
  '启用' = 1,
}

// /** 应收过滤 */
// export enum EReceivableFilter {
//   '全部' = 0,
//   '应收不为0' = 1,
// }

// /** 应付过滤 */
// export enum EPayableFilter {
//   '全部' = 0,
//   '应付不为0' = 1,
// }

interface ICustomerItem {
  label: string;
  value: string;
}

/** 客户列表格式 */
export interface ICustomerList {
  customerList: ICustomerItem[];
}

/** 对账状态 */
export enum ReconciliationSettlementStatus {
  '未完成' = 0,
  '已完成' = 1,
}

/** 是否生成对账单 */
export enum ReconciliationStatementStatus {
  '未生成' = 0,
  '已生成' = 1,
}

/** 应收过滤、应付过滤 */
export enum ReceivableAndPayableFilter {
  '全部' = 0,
  '无发生额不显示' = 1,
  '余额为0不显示' = 2,
  '无发生额且余额为0不显示' = 3,
}

export type SummarySearchFormValues = {
  /** 时间范围 */
  time?: Dayjs[];
  /** 开始时间 */
  startTime?: string;
  /** 结束时间 */
  endTime?: string;
  /** 客户、供应商 */
  customerId?: string;
  /** 状态过滤 */
  status?: EStatusFilter;
  /** 应收|应付过滤 */
  amountShowType?: ReceivableAndPayableFilter;
};

export type ReconciliationFormValues = Omit<
  RequestBasicReconciliationQueryData,
  'customerIds' | 'bizUserIds' | 'sourceTypes'
> & {
  customerIds: { label: string; value: string };
  bizUserIds: string;
  sourceTypes: string;
};
