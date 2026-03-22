import type { IOption } from '@slt/base-ui';
import { enumToOptions } from '@slt/utils';

/** 物流对账-结算状态 */
export enum LogisticsReconciliationSettleStatus {
  '未结算' = 0,
  '已结算' = 1,
}

/** 物流对账-筛选时间 */
export enum LogisticsReconciliationSearchTimeType {
  '发货时间' = 'deliveryTime',
  '付款时间' = 'payTime',
  '账单导入时间' = 'importTime',
}

export const logisticsReconciliationTimeOptions = enumToOptions(
  LogisticsReconciliationSearchTimeType,
).filter((r) => Boolean(r)) as IOption[];
