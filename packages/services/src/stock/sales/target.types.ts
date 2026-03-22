import type { CommonTableResultVO } from '../../common.types';

export type StockSaleTargetListQueryParams = {
  /** 销售目标名称(快速查询) */
  targetName: string;
  /** 执行状态 */
  targetStatusList: number[];
  /** 考核时间方式 */
  assessTypeList: number[];
  /**
   * 考核开始时间（格式：YYYY-MM-DD）
   */
  assessStartTime?: string;
  /**
   * 考核结束时间（格式：YYYY-MM-DD）
   */
  assessEndTime?: string;
  /**
   * 创建结束时间（格式：YYYY-MM-DD）
   */
  createEndTime?: string;
  /**
   * 创建开始时间（格式：YYYY-MM-DD）
   */
  createStartTime?: string;
  /**
   * 修改结束时间（格式：YYYY-MM-DD）
   */
  modifyEndTime?: string;
  /**
   * 修改开始时间（格式：YYYY-MM-DD）
   */
  modifyStartTime?: string;
  /** 考核指标 */
  assessIndexList: number[];
  /** 考核维度 */
  assessDimensionList: number[];
};

export type StockSaleTargetListVO = {
  id: string;
  /** 销售目标名称 */
  targetName: string;
  /** 执行状态 */
  targetStatus: number;
  targetStatusDesc: string;
  /** 考核时间方式 */
  assessType: number;
  assessTypeDesc: string;
  /**
   * 开始时间（格式：YYYY-MM-DD）
   */
  startTime?: string;
  /**
   * 结束时间（格式：YYYY-MM-DD）
   */
  endTime?: string;
  /** 考核指标 */
  assessIndex: number;
  assessIndexDesc: string;
  /** 考核维度 */
  assessDimension: number;
  assessDimensionDesc: string;
  /** 修改人 */
  modifiedUserName: string;
  /** 修改时间 */
  gmtModified: string;
  /** 创建人 */
  createUserName: string;
  /** 创建时间 */
  gmtCreate: string;
};

/** 销售目标设置详情表格数据字段 */
export interface StockSaleTargetCreateDetailVO {
  /** 前端自定义唯一标识 */
  uid: string;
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
  /** 公司+分解到月时，月份字段 */
  month?: number;
  /** 列目标值（同时也是全年目标） */
  targetValue?: number;
  targetRate?: number;
  children?: StockSaleTargetCreateDetailVO[];
  /**
   * 1月目标占比
   */
  month1TargetRate?: number;
  /**
   * 1月目标值
   */
  month1TargetValue?: number;
  /**
   * 2月目标占比
   */
  month2TargetRate?: number;
  /**
   * 2月目标值
   */
  month2TargetValue?: number;
  /**
   * 3月目标占比
   */
  month3TargetRate?: number;
  /**
   * 3月目标值
   */
  month3TargetValue?: number;
  /**
   * 4月目标占比
   */
  month4TargetRate?: number;
  /**
   * 4月目标值
   */
  month4TargetValue?: number;
  /**
   * 5月目标占比
   */
  month5TargetRate?: number;
  /**
   * 5月目标值
   */
  month5TargetValue?: number;
  /**
   * 6月目标占比
   */
  month6TargetRate?: number;
  /**
   * 6月目标值
   */
  month6TargetValue?: number;
  /**
   * 7月目标占比
   */
  month7TargetRate?: number;
  /**
   * 7月目标值
   */
  month7TargetValue?: number;
  /**
   * 8月目标占比
   */
  month8TargetRate?: number;
  /**
   * 8月目标值
   */
  month8TargetValue?: number;
  /**
   * 9月目标占比
   */
  month9TargetRate?: number;
  /**
   * 9月目标值
   */
  month9TargetValue?: number;
  /**
   * 10月目标占比
   */
  month10TargetRate?: number;
  /**
   * 10月目标值
   */
  month10TargetValue?: number;
  /**
   * 11月目标占比
   */
  month11TargetRate?: number;
  /**
   * 11月目标值
   */
  month11TargetValue?: number;
  /**
   * 12月目标占比
   */
  month12TargetRate?: number;
  /**
   * 12月目标值
   */
  month12TargetValue?: number;
}

export type StockSaleTargetCreateParams = {
  /** 修改时有 */
  id?: string;
  /**
   * 考核维度：1=公司，2=部门，3=店铺，4=商品（默认1）
   */
  assessDimension: number;
  /**
   * 考核指标：1=销售额，2=销售数量（默认1）
   */
  assessIndex: number;
  /**
   * 考核方式：1=按年，2=按季度，3=按月（默认1）
   */
  assessType: number;
  /**
   * 是否分解到部门：0=否，1=是（考核维度=公司时生效，默认0）
   */
  decomposeDept?: number;
  /**
   * 是否分解到月：0=否，1=是（考核方式=按年时生效，默认1）
   */
  decomposeMonth?: number;
  /**
   * 是否分解到店铺：0=否，1=是（考核维度=公司/部门时生效，默认0）
   */
  decomposeShop?: number;
  /**
   * 销售目标名称（限100字）
   */
  targetName: string;
  /**
   * 考核时间范围（格式：年=2025；季度=2025Q3；月=2025-10）
   */
  timeRange: string;
  /**
   * 销售总目标（支持2位小数）
   */
  totalTarget: number;
  /** 目标设置的详情列表 */
  detailList: StockSaleTargetCreateDetailVO[];
};

export type StockSaleTargetDetailQueryVO = {
  /** 修改时必填 */
  id: string;
  /**
   * 考核维度：1=公司，2=部门，3=店铺，4=商品（默认1）
   */
  assessDimension: number;
  /**
   * 考核指标：1=销售额，2=销售数量（默认1）
   */
  assessIndex: number;
  /**
   * 考核方式：1=按年，2=按季度，3=按月（默认1）
   */
  assessType: number;
  /**
   * 是否分解到部门：0=否，1=是（考核维度=公司时生效，默认0）
   */
  decomposeDept?: number;
  /**
   * 是否分解到月：0=否，1=是（考核方式=按年时生效，默认1）
   */
  decomposeMonth?: number;
  /**
   * 是否分解到店铺：0=否，1=是（考核维度=公司/部门时生效，默认0）
   */
  decomposeShop?: number;
  /**
   * 销售目标名称（限100字）
   */
  targetName: string;
  /**
   * 考核时间范围（格式：年=2025；季度=2025Q3；月=2025-10）
   */
  timeRange: string;
  /**
   * 销售总目标（支持2位小数）
   */
  totalTarget: number;
  pageData: CommonTableResultVO<StockSaleTargetCreateDetailVO>;
};

export interface StockSaleTargetExecuteDetailVO {
  uid?: string;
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
  /** 公司+分解到月时，月份字段 */
  month?: string;
  /** 目标值（同时也是全年） */
  targetValue?: number;
  targetRate?: number;
  /** 已完成金额（同时也是全年） */
  finished?: number;
  /** 目标差额（同时也是全年） */
  unfinished: number;
  /** 完成率（同时也是全年） */
  completeRate: number;
  children?: StockSaleTargetExecuteDetailVO[];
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

export type StockSaleTargetExecuteSummaryData = {
  /** 下面是合计字段 */
  completeRatePageTotal?: string;
  finishedPageTotal?: string;
  month1CompleteRatePageTotal?: string;
  month1FinishedPageTotal?: string;
  month1TargetRatePageTotal?: string;
  month1TargetValuePageTotal?: string;
  month1UnfinishedPageTotal?: string;
  month2CompleteRatePageTotal?: string;
  month2FinishedPageTotal?: string;
  month2TargetRatePageTotal?: string;
  month2TargetValuePageTotal?: string;
  month2UnfinishedPageTotal?: string;
  month3CompleteRatePageTotal?: string;
  month3FinishedPageTotal?: string;
  month3TargetRatePageTotal?: string;
  month3TargetValuePageTotal?: string;
  month3UnfinishedPageTotal?: string;
  month4CompleteRatePageTotal?: string;
  month4FinishedPageTotal?: string;
  month4TargetRatePageTotal?: string;
  month4TargetValuePageTotal?: string;
  month4UnfinishedPageTotal?: string;
  month5CompleteRatePageTotal?: string;
  month5FinishedPageTotal?: string;
  month5TargetRatePageTotal?: string;
  month5TargetValuePageTotal?: string;
  month5UnfinishedPageTotal?: string;
  month6CompleteRatePageTotal?: string;
  month6FinishedPageTotal?: string;
  month6TargetRatePageTotal?: string;
  month6TargetValuePageTotal?: string;
  month6UnfinishedPageTotal?: string;
  month7CompleteRatePageTotal?: string;
  month7FinishedPageTotal?: string;
  month7TargetRatePageTotal?: string;
  month7TargetValuePageTotal?: string;
  month7UnfinishedPageTotal?: string;
  month8CompleteRatePageTotal?: string;
  month8FinishedPageTotal?: string;
  month8TargetRatePageTotal?: string;
  month8TargetValuePageTotal?: string;
  month8UnfinishedPageTotal?: string;
  month9CompleteRatePageTotal?: string;
  month9FinishedPageTotal?: string;
  month9TargetRatePageTotal?: string;
  month9TargetValuePageTotal?: string;
  month9UnfinishedPageTotal?: string;
  month10CompleteRatePageTotal?: string;
  month10FinishedPageTotal?: string;
  month10TargetRatePageTotal?: string;
  month10TargetValuePageTotal?: string;
  month10UnfinishedPageTotal?: string;
  month11CompleteRatePageTotal?: string;
  month11FinishedPageTotal?: string;
  month11TargetRatePageTotal?: string;
  month11TargetValuePageTotal?: string;
  month11UnfinishedPageTotal?: string;
  month12CompleteRatePageTotal?: string;
  month12FinishedPageTotal?: string;
  month12TargetRatePageTotal?: string;
  month12TargetValuePageTotal?: string;
  month12UnfinishedPageTotal?: string;
  targetPageTotal?: string;
  unfinishedPageTotal?: string;
};

export type StockSaleTargetExecuteQueryVO = {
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
  /** 目标差额 */
  unfinished: number;
  /** 完成率 */
  completeRate: number;
  /** 目标设置的详情列表 */
  pageData: CommonTableResultVO<StockSaleTargetExecuteDetailVO>;
} & StockSaleTargetExecuteSummaryData;
