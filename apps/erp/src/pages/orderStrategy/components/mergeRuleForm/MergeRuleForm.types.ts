import type { BooleanNumber } from '@slt/utils';

export type MergeRuleFormValues = {
  /** 订单智能合并 */
  intelligentMerge: BooleanNumber;
  /** 已合并的订单继续合并 */
  mergedReMerge: BooleanNumber;
  /** 已拆分的订单继续合并 */
  splitMerge: BooleanNumber;
  /** 物流公司和物流单号不同时允许合并 */
  logisticsMerge: BooleanNumber;
  /** 发货中订单允许合并 */
  deliveryMerge: BooleanNumber;
  /** 换货、补发订单允许合并 */
  exchangeMerge: BooleanNumber;
  /** 限制重量 */
  limitWeight: BooleanNumber;
  /** 重量 */
  weight?: number;
  /** 允许合并异常 */
  mergeException?: string[];
  /** 排除订单标签 */
  excludeOrderTag?: string[];
};
