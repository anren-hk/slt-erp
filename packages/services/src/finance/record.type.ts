/** ----------------------------------- 利润表统计-------------------------------------- */

import type { IOption } from '@slt/base-ui';

/** 利润表统计，请求参数 */
export type FinanceRecordReportParams = {
  /** 查询月份 */
  queryMonth: string;
  /** 项目过滤，1:显示全部，2:发生额不为0 */
  filterZero: number;
  dimensionItemIdList?: IOption[];
};

export type FinanceRecordReportDimensionParams = {
  /**
   * 查询维度
   * 1-店铺维度 2-客户维度
   */
  dimension?: number;
  /**
   * 查询维度项(客户/店铺)ID列表
   */
  dimensionItemIdList?: string[];
  dimensionItemIdListByShop?: string[];
  dimensionItemIdListByClient?: string[];
  /**
   * 查询月份
   */
  queryMonth: string;
  queryDate: string;
  /**
   * 是否过滤发生额为0的项目
   * 1:显示全部，2:发生额不为0
   */
  filterZero?: number;
};

export type CategoryReportRecord = {
  id: string;
  /** 类目id */
  categoryId: string;
  /** 类目编号 */
  categoryNo: string;
  /** 类目名称 */
  categoryName: string;
  /** 本月发生额 */
  monthAmount: number;
  /** 是否是项目 */
  project: boolean;
  /** 本年发生额 */
  yearAmount: number;
  /** 子类目 */
  children?: CategoryReportRecord[];
};

/** 利润表统计，响应参数 */
export type FinanceRecordReportResponse = CategoryReportRecord[];
export type MapString = {
  '0'?: string;
  [property: string]: any;
};

export type DimensionReportVO = {
  /**
   * 数据来源
   */
  dataSource?: DimensionReportDataSourceItemVO[];
  /**
   * 维度类型
   * 1-店铺维度 2-客户维度
   */
  dimension?: number;
  /**
   * 维度项名称列表
   */
  dimensionItemNameList?: string[];
  /**
   * 维度项名称映射
   */
  dimensionItemNameMap?: MapString;
};

/**
 * 数据
 */
export type DetailListVO = {
  dimensionItemId: string;
  dimensionItemName: string;
  monthly: string;
  yearly: string;
};

export type DimensionReportDataSourceItemVO = {
  /** 前端自己遍历加上的 */
  id: string;
  /**
   * 科目ID
   */
  categoryId: string;
  /**
   * 科目名称
   */
  categoryName?: string;
  /**
   * 科目编号
   */
  categoryNo?: string;
  /**
   * 子项
   */
  children?: DimensionReportDataSourceItemVO[];
  /**
   * 数据
   */
  detailList?: DetailListVO[];
  /**
   * 是否项目
   */
  isProject?: boolean;
  totalMonthly?: number;
  totalYearly?: number;
};

/** ----------------------------------- 收入/支出列表-------------------------------------- */
/** 明细账本，请求参数 */
export type FinanceRecordDetailParams = {
  /** 开始时间 */
  startTime: string;
  /** 结束时间 */
  endTime: string;
  /** 类目编号 */
  categoryNos: (string | number)[];
};

export type CategoryRecordDetailVO = {
  /** 单据时间 */
  billDateTime: string;
  /** 单据编号 */
  billNo: string;
  /** 单据id */
  billId: string;
  /** 单据类型 */
  billType: string;
  /** 单据类型名称 */
  billTypeDesc: string;
  /** 业务类型 */
  businessType: string;
  /** 供应商/客户名称 */
  customerName: string;
  /** 业务员名称 */
  saleManName: string;
  /** 部门名称 */
  departmentName: string;
  /** 单据备注 */
  remark: string;
  /** 发生额 */
  amount: number;
  /** 余额 */
  remainingSum?: string;
};

/** 明细账本，响应参数 */
export type FinanceRecordDetailResponse = {
  /** 之前发生额 */
  beforeAmount: number;
  /** 前页发生额 */
  pageBeforeAmount: number;
  /** 合计金额 */
  totalAmount: number;
  /** 详情信息 */
  details: CategoryRecordDetailVO[];
};

/** ----------------------------------- 获取项目选项-------------------------------------- */
/** 获取项目选项， 请求参数 */
export type FinanceRecordCategoryTreeParams = {
  /** 项目类型，1:收入类，2:支出类, 3:全部 */
  treeType: number;
  /** 搜索关键字 */
  treeSearchKey?: string;
};

export type FinanceCategoryRespVO = {
  /** 项目编码 */
  code: string;
  /** 项目名称 */
  name: string;
  /** 项目id */
  id: string;
  /** 是否是项目 */
  project: boolean;
  /** 子项目 */
  children?: FinanceCategoryRespVO[];
  projectId: string;
};

/** 获取项目选项，响应参数 */
export type FinanceRecordCategoryTreeResponse = FinanceCategoryRespVO;
