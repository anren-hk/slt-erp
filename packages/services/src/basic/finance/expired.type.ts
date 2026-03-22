import type { CreditAvailableStatusEnum } from '@slt/utils';

/** 超期应收款页面，请求参数data */
export type RequestExpiredQueryData = {
  /** 单据开始时间 */
  billStartTime?: string;
  /** 单据结束时间 */
  billEndTime?: string;
  /** 客户id */
  customerIds?: string;
  /** 单据单号 */
  billNos?: string;
  /** 单据类型 */
  billTypes?: string;
  /** 业务员id */
  salesManIds?: string;
  /** 单据类型 */
  businessTypes?: string;
  /** 到期开始时间 */
  expiredStartTime?: string;
  /** 到期结束时间 */
  expiredEndTime?: string;
};
/** 批量与单个修改到期时间，请求参数 */
export type RequestExpiredModifyData = {
  /** 单据id */
  ids: string[];
  /** 到期时间 */
  expiredTime?: string;
};

/** 超期应收款页面，table数据字段 */
export type ResponseExpiredData = {
  id: string;
  /** 单据时间 */
  billDateTime: string;
  /** 业务类型 */
  businessName: string;
  /** 单据id */
  billId: string;
  /** 单据单号 */
  billNo: string;
  /** 单据类型（编号） */
  billType: string;
  /** 单据类型 */
  billTypeName: string;
  /** 客户id */
  customerId: string;
  /** 客户名称 */
  customerName: string;
  /** 应收 */
  receivableAmount: number;
  /** 已收 */
  receivedAmount: number;
  /** 待收 */
  receivableArrearsAmount: number;
  /** 到期时间 */
  expiredTime: string;
  /** 超期天数 */
  expiredDays: string;
  /** 信用可用状态 */
  creditAvailableStatus?: CreditAvailableStatusEnum;
};
