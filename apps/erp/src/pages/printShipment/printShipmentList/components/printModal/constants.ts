import { PrintType } from './types';

export enum PrintTypeCn {
  '物流单' = PrintType.LogisticsBill,
  '发货单' = PrintType.DeliveryBill,
  '汇总单' = PrintType.SummaryBill,
}

export enum PrintStep {
  /**重复打印确认 */
  'StepPrintRepeat' = 1,
  /**打印前信息展示 */
  'StepPrintOrderInfo' = 2,
}
