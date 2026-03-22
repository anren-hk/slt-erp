import type { Dayjs } from 'dayjs';
import type { StockSaleTargetCreateDetailFormValue } from './components/targetSettingDetailTable/types';

/** 执行状态 */
export const ExecuteStatusEnumObj = {
  未开始: 1,
  执行中: 2,
  已结束: 3,
  已终止: 4,
} as const;

/** 考核时间方式 */
export const AssessmentTimeMethodEnumObj = {
  按年: 1,
  按季: 2,
  按月: 3,
} as const;

/** 考核维度 */
export const AssessmentDimensionEnumObj = {
  公司: 1,
  部门: 2,
  店铺: 3,
  商品: 4,
} as const;

/** 考核指标 */
export const AssessmentIndexEnumObj = {
  销售额: 1,
  销售数量: 2,
} as const;

export type ExecuteStatusType = keyof typeof ExecuteStatusEnumObj;
export type AssessmentTimeMethodType = keyof typeof AssessmentTimeMethodEnumObj;
export type AssessmentDimensionType = keyof typeof AssessmentDimensionEnumObj;
export type AssessmentIndexType = keyof typeof AssessmentIndexEnumObj;

/** ---------------------------销售目标设置相关类型定义----------------------------- */
/** 销售目标设置页面类型 */
export const SalesTargetSettingPageTypeEnumObj = {
  Add: 'add',
  Edit: 'edit',
  View: 'view',
} as const;
export type SalesTargetSettingPageType =
  keyof typeof SalesTargetSettingPageTypeEnumObj;

export type SalesTargetSettingProps = {
  id?: string;
  type: SalesTargetSettingPageType;
  isCopy?: boolean;
};

export type StockSaleTargetCreateParamsFormValue = {
  id?: string;
  /** 销售目标名称 */
  targetName: string;
  /** 考核时间方式 */
  assessType: number;
  /** 考核时间 */
  timeRange: Dayjs;
  /** 考核指标 */
  assessIndex: number;
  /** 考核维度 */
  assessDimension: number;
  /** 是否分解到部门：0=否，1=是（考核维度=公司时生效，默认0） */
  decomposeDept?: boolean;
  /** 是否分解到店铺：0=否，1=是（考核维度=公司/部门时生效，默认0） */
  decomposeShop?: boolean;
  /** 是否分解到月：0=否，1=是（考核方式=按年时生效，默认1） */
  decomposeMonth?: boolean;
  /** 总销售目标金额 */
  totalTarget: number;
  /** 目标设置的详情列表 */
  detailList: StockSaleTargetCreateDetailFormValue[];
};

export interface StockSaleTargetExecuteDetailTable {
  id: string;
  /** 部门id */
  deptId?: string;
  /** 部门名称 */
  deptName?: string;
  /** 店铺id */
  shopId?: string;
  /** 店铺名称 */
  shopName?: string;
  /** 商品id */
  goodsId?: string;
  /** 商品名称 */
  goodsName?: string;
  /** 对象id，即是部门又是店铺id */
  objectId?: string;
  objectName?: string;
  /** 公司+分解到月时，月份字段 */
  month?: string;
  /** 公司+分解到月时，月份对应的目标金额字段 */
  targetValue?: number;
  targetRate?: number;
  /** 已完成金额 */
  finished?: number;
  /** 差额（目标-完成额） */
  unfinished?: number;
  /** 完成率(完成额/目标) */
  completeRate?: number;
  children?: StockSaleTargetExecuteDetailTable[];
  // 全年目标值
  yearTargetValue?: number;
  yearTargetRate?: number;
  // 全年待分配金额
  yearAwaitDistributionAmount?: number;
  /** 全年完成额 */
  yearFinished?: number;
  /** 全年差额（目标-完成额） */
  yearUnfinished?: number;
  /** 全年完成率(完成额/目标) */
  yearCompleteRate?: number;
  month1TargetValue?: number;
  month1TargetRate?: number;
  /** 一月的完成额 */
  month1Finished?: number;
  /** 一月的差额（目标-完成额） */
  month1Unfinished?: number;
  /** 一月的完成率(完成额/目标) */
  month1CompleteRate?: number;
  month2TargetValue?: number;
  month2TargetRate?: number;
  /** 二月的完成额 */
  month2Finished?: number;
  /** 二月的差额（目标-完成额） */
  month2Unfinished?: number;
  /** 二月的完成率(完成额/目标) */
  month2CompleteRate?: number;
  month3TargetValue?: number;
  month3TargetRate?: number;
  /** 三月的完成额 */
  month3Finished?: number;
  /** 三月的差额（目标-完成额） */
  month3Unfinished?: number;
  /** 三月的完成率(完成额/目标) */
  month3CompleteRate?: number;
  month4TargetValue?: number;
  month4TargetRate?: number;
  /** 四月的完成额 */
  month4Finished?: number;
  /** 四月的差额（目标-完成额） */
  month4Unfinished?: number;
  /** 四月的完成率(完成额/目标) */
  month4CompleteRate?: number;
  month5TargetValue?: number;
  month5TargetRate?: number;
  /** 五月的完成额 */
  month5Finished?: number;
  /** 五月的差额（目标-完成额） */
  month5Unfinished?: number;
  /** 五月的完成率(完成额/目标) */
  month5CompleteRate?: number;
  month6TargetValue?: number;
  month6TargetRate?: number;
  /** 六月的完成额 */
  month6Finished?: number;
  /** 六月的差额（目标-完成额） */
  month6Unfinished?: number;
  /** 六月的完成率(完成额/目标) */
  month6CompleteRate?: number;
  month7TargetValue?: number;
  month7TargetRate?: number;
  /** 七月的完成额 */
  month7Finished?: number;
  /** 七月的差额（目标-完成额） */
  month7Unfinished?: number;
  /** 七月的完成率(完成额/目标) */
  month7CompleteRate?: number;
  month8TargetValue?: number;
  month8TargetRate?: number;
  /** 八月的完成额 */
  month8Finished?: number;
  /** 八月的差额（目标-完成额） */
  month8Unfinished?: number;
  /** 八月的完成率(完成额/目标) */
  month8CompleteRate?: number;
  month9TargetValue?: number;
  month9TargetRate?: number;
  /** 九月的完成额 */
  month9Finished?: number;
  /** 九月的差额（目标-完成额） */
  month9Unfinished?: number;
  /** 九月的完成率(完成额/目标) */
  month9CompleteRate?: number;
  month10TargetValue?: number;
  month10TargetRate?: number;
  /** 十月的完成额 */
  month10Finished?: number;
  /** 十月的差额（目标-完成额） */
  month10Unfinished?: number;
  /** 十月的完成率(完成额/目标) */
  month10CompleteRate?: number;
  month11TargetValue?: number;
  month11TargetRate?: number;
  /** 十一月的完成额 */
  month11Finished?: number;
  /** 十一月的差额（目标-完成额） */
  month11Unfinished?: number;
  /** 十一月的完成率(完成额/目标) */
  month11CompleteRate?: number;
  month12TargetValue?: number;
  month12TargetRate?: number;
  /** 十二月的完成额 */
  month12Finished?: number;
  /** 十二月的差额（目标-完成额） */
  month12Unfinished?: number;
  /** 十二月的完成率(完成额/目标) */
  month12CompleteRate?: number;
}
export type StockSaleTargetExecuteInfo = {
  id: string;
  /** 销售目标名称 */
  targetName: string;
  /** 目标状态 */
  targetStatus: number;
  /** 考核时间方式 */
  assessType: number;
  /** 考核时间 */
  timeRange: string;
  /** 考核指标 */
  assessIndex: number;
  /** 考核维度 */
  assessDimension: number;
  /** 分解到部门 */
  decomposeDept?: number;
  /** 分解到店铺 */
  decomposeShop?: number;
  /** 分解到月 */
  decomposeMonth?: number;
  /** 总销售目标金额 */
  totalTarget: number;
  /** 已完成目标金额 */
  finished: number;
  /** 目标差值（目标-已完成） */
  unfinished: number;
  /** 完成率(已完成/目标) */
  completeRate: number;
  /** 目标设置的详情列表 */
  detailList: StockSaleTargetExecuteDetailTable[];
};
