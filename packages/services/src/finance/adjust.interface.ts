import type { BillBusinessType, BillTypeEnum } from '@slt/utils';
import type { BillAttachmentListTypes } from '../common.types';

export type FinanceAdjustAccountQueryOrderListParams = {
  /** 单据时间开始时间 */
  billDateTimeStart?: string;
  /** 单据时间结束时间 */
  billDateTimeEnd?: string;
  /** 单据编号批量查询 */
  billNoList?: string[];
  /** 单据编号匹配类型 */
  billNoMatchType?: number;
  /** 单据状态 */
  billStatus?: number;
  /** 单据类型 */
  billType?: BillTypeEnum;
  /** 业务类型 */
  businessTypeList?: number[];
  /** 调账对象，收钱为客户，付钱为供应商 */
  customerIdList?: number[];
  /** 快捷查询 */
  labelValue?: string;
  /** 业务员id */
  salesManIdList?: number[];
};

/** 调账单调账明细 */
export type AdjustmentBillAdjustDetailDTO = {
  /** 调账前金额 */
  beforeAmount?: string | number;
  /** 调账金额 */
  amount?: string | number;
  /** 调账后金额 */
  afterAmount?: string | number;
  /** 明细备注 */
  remark?: string;
};

export type FinanceAdjustAccountQueryOrderListDTO = {
  id: string;
  /** 单据日期 */
  billDateTime?: string;
  /** 单据编号 */
  billNo?: string;
  /** 单据状态 */
  billStatus?: number;
  /** 单据类型 */
  billType?: string;
  /** 业务类型 */
  businessType?: number;
  /** 调账对象id，收钱为客户，付钱为供应商 */
  customerId?: number;
  /** 调账对象名称 */
  customerName?: string;
  /** 部门级联数据 */
  departmentCascadeIdList?: string[];
  /** 部门id */
  departmentId?: number;
  /** 部门名称 */
  departmentName?: string;
  /** 调账明细 */
  detail?: AdjustmentBillAdjustDetailDTO;
  /** 单据备注 */
  remark?: string;
  /** 业务员id */
  salesManId?: number;
  /** 业务员名称 */
  salesManName?: string;
  billAttachmentList?: BillAttachmentListTypes[];
};

export type FinanceAdjustOrderCreateOrUpdateParams = {
  id?: string;
  /** 单据日期 */
  billDateTime: string;
  /** 单据编号 */
  billNo: string;
  /** 单据状态 */
  billStatus: number;
  /** 单据类型 */
  billType: string;
  /** 业务类型 */
  businessType: BillBusinessType;
  /** 调账对象id，收钱为客户，付钱为供应商 */
  customerId: number | string;
  /** 部门id */
  departmentId?: string;
  /** 单据备注 */
  remark?: string;
  /** 业务员id */
  salesManId?: number | string;
  /** 对账单id */
  statementId?: string;
  /** 调账明细 */
  detail?: AdjustmentBillAdjustDetailDTO;
  /** 单据附件 */
  billAttachmentList?: BillAttachmentListTypes[];
};
