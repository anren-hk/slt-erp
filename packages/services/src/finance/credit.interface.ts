import type { BillBusinessType } from '@slt/utils';

export type FinanceCreditChangeBillCreateOrderParams = {
  /** 金额 */
  amount: number;
  /** 单据编号 */
  billNo: string;
  /** 单据类型 */
  billType: string;
  /** 业务类型 */
  businessType: BillBusinessType;
  /** 客户id */
  customerId: string | number;
  /** 备注 */
  remark?: string;
};

export type FinanceCreditChangeBillDTO = {
  /** 金额 */
  amount?: number;
  /** 单据时间 */
  billDateTime?: string;
  /** 单据编号 */
  billNo?: string;
  /** 单据类型 */
  billType?: string;
  /** 单据类型 */
  billTypeText?: string;
  /** 业务类型 */
  businessType?: number;
  /** 业务类型 */
  businessTypeText?: string;
  /** 客户id */
  customerId?: number;
  /** 备注 */
  remark?: string;
};

/** 对账单，去收款信息获取 */
export type ContrastQueryReceivableInfoParams = {
  /**
   * 对账单数量
   */
  statementCount?: number;
  /**
   * 待收款金额
   */
  waitReceiveAmount?: number;
  /**
   * 当前收款金额
   */
  currentReceiveAmount?: number;
  /**
   * 其他收款单占用数量
   */
  occupyReceiveCount?: number;
  /**
   * 其他收款单占用的单据的编号
   */
  occupyReceiveBillNoList?: string[];
  /** 已付款完成的单据的编号 */
  needlessReceiveBillNoList?: string[];
  /**
   * 金额为0单据数量
   */
  needlessReceiveCount?: number;
};
