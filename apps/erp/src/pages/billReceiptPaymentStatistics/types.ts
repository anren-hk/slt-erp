/**
 * 单据收付款统计 - 类型定义
 */

/** 查询表单参数 */
export interface QueryFormValues {
  /** 单据日期范围 */
  billDateRange?: [string, string];
  /** 客户ID列表 */
  customerIdList?: string[];
  /** 供应商ID列表 */
  supplierIdList?: string[];
  /** 店铺ID列表 */
  shopIdList?: string[];
  /** 单据编号列表 - 表单中为字符串，处理后为数组 */
  billNoList?: string | string[];
  /** 内部订单号类型 */
  orderNoType?: 'original' | 'internal' | 'afterSale';
  /** 内部订单号列表 - 表单中为字符串，处理后为数组 */
  orderNoList?: string | string[];
  /** 结算单号 */
  settlementNo?: string;
  /** 结算状态 */
  settlementStatusList?: ('unsettled' | 'partialSettled' | 'settled')[];
  /** 单据类型 - 使用 BillTypeEnum */
  billTypes?: string[];
  /** 业务类型 */
  businessTypeList?: string[];
  /** 业务员ID列表 */
  salesmanIdList?: string[];
  /** 单据备注 */
  billRemark?: string;
  /** 金额范围 */
  amountRange?: [number, number];
  /** 是否紧急单据 */
  isUrgent?: boolean;
  /** 优先级 */
  priority?: number;
  /** 快速日期范围 */
  quickDateRange?: [string, string];
  /** 处理后的字段 */
  billDateStart?: string;
  billDateEnd?: string;
  minAmount?: number;
  maxAmount?: number;
  quickDateStart?: string;
  quickDateEnd?: string;
  businessTypes?: string[];
}

/** 单据收付款统计数据项 */
export interface BillReceiptPaymentItem {
  /** 主键ID */
  id: string;
  /** 单据日期 */
  billDate: string;
  /** 单据编号 */
  billNo: string;
  /** 单据类型 */
  billType: string;
  /** 业务类型 */
  businessType: string;
  /** 客户名称 */
  customerName?: string;
  /** 供应商名称 */
  supplierName?: string;
  /** 店铺名称 */
  shopName?: string;
  /** 原始订单号 */
  originalOrderNo?: string;
  /** 内部订单号 */
  internalOrderNo?: string;
  /** 关联售后订单号 */
  afterSaleOrderNo?: string;
  /** 结算单号 */
  settlementNo?: string;
  /** 单据金额 */
  billAmount: number;
  /** 已结算金额 */
  settledAmount: number;
  /** 待结算金额 */
  unsettledAmount: number;
  /** 结算状态 */
  settlementStatus: string;
  /** 业务员 */
  salesman?: string;
  /** 部门 */
  department?: string;
  /** 单据备注 */
  billRemark?: string;
}

/** 结算详情数据项 */
export interface SettlementDetailItem {
  /** 主键ID */
  id: string;
  /** 单据日期 */
  billDate: string;
  /** 单据编号 */
  billNo: string;
  /** 单据类型 */
  billType: string;
  /** 本次结算金额 */
  settlementAmount: number;
  /** 业务员 */
  salesman?: string;
  /** 部门 */
  department?: string;
  /** 单据备注 */
  billRemark?: string;
}

/** 结算详情弹窗Props */
export interface SettlementDetailModalProps {
  /** 是否显示 */
  visible: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 单据信息 */
  billInfo: {
    billNo: string;
    billType: string;
    settledAmount: number;
    id: string;
  };
}
