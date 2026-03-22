import type {
  BillOriginType,
  MerchantType,
  SynergyStatusType,
} from '@slt/utils';
import type { CommonTableResultVO } from '../common.types';
import type { ShareConfigBO } from './advance.interface';

// Start of Selection
export interface AccountBalanceDTO {
  /****信用余额 */
  usableCreditAmount?: number | string;
  /*** 预收款余额 */
  availableAdvanceAmount?: number;
  /*** false表示授信冻结，无可用余额 */
  creditEnable?: boolean;
  /*** 表示授信额度不限制 */
  controlCredit?: boolean;
}
export interface AccountBalanceFrontendDTO extends AccountBalanceDTO {
  /****信用余额 */
  preGetUsableCreditAmount?: number | string;
  /****信用余额 */
  prePayUsableCreditAmount?: number | string;
  /*** 预收款余额 */
  preGetAvailableAdvanceAmount?: number;
  /**预付 */
  prePayAvailableAdvanceAmount?: number;
  preGetCreditEnable?: boolean;
  preControlCredit?: boolean;
  prePayCreditEnable?: boolean;
  prePayControlCredit?: boolean;
}
export type FinanceAdvanceFinanceBillListParams = {
  billType: string; // 必传（SK16000），收款单的编码是SK16000
  billDateTimeStart?: string; // 单据开始时间
  billDateTimeEnd?: string; // 单据结束时间
  billStatus?: string; // 单据状态，通过/api/bill/bill/statues接口获取下拉数据源
  customerIdList?: string[]; // 客户id集合，通过/api/basic/distributor/merchant/select/input/more接口获取下拉数据源
  labelValue?: string; // 快捷查询
  salesManIdList?: string[]; // 业务员id集合
};

export interface FinanceBillDetailDTO {
  id?: string;
  tenantId?: string;
  financeBillId?: string;
  billNo?: string;
  accountId?: string;
  accountName?: string;
  accountNo?: string;
  settlementType?: number;
  amount?: string;
  remark?: string;
  createUserId?: string;
  createUserName?: string;
  modifiedUserId?: string;
  modifiedUserName?: string;
  gmtCreate?: string;
  gmtModified?: string;
}

export interface BusinessBillDTO {
  id?: string;
  tenantId?: string;
  financeBillId?: string;
  billType?: string;
  businessType?: string;
  businessBillId?: string;
  businessBillTime?: string;
  customerId?: string;
  remark?: string;
  settlementAmount?: string;
  receiveAmount?: string;
  createUserId?: string;
  createUserName?: string;
  modifiedUserId?: string;
  modifiedUserName?: string;
  gmtCreate?: string;
  gmtModified?: string;
  businessBillNo?: string;
  billId?: string;
}

export interface FinanceBillDTO {
  id: string;
  tenantId?: string;
  billNo?: string;
  billType?: string;
  businessType?: string;
  billDateTime?: string;
  departmentId?: string;
  customerId?: string;
  customerName?: string;
  allocatedAmount?: string;
  billStatus?: number;
  totalAmount?: string;
  settlementAmount?: string;
  receiveTotalAmount?: string;
  detailTotalAmount?: string;
  discount?: string;
  prePayment?: string;
  remark?: string;
  createUserId?: string;
  createUserName?: string;
  modifiedUserId?: string;
  modifiedUserName?: string;
  gmtCreate?: string;
  gmtModified?: string;
  detailList?: FinanceBillDetailDTO[];
  businessBillList?: BusinessBillDTO[];
  /** 协同状态 */
  synergyStatus?: SynergyStatusType;
  /** 协同单据审核拒绝原因 */
  rejectReason?: string;
  /** 单据来源 */
  createType?: BillOriginType;
  /** 是否允许按单结算 */
  allowSettlementByOrder?: boolean;
  /** 结算单据-金额合计 */
  businessBillTotalAmount?: string;
  /** 结算单据-本次结算金额 */
  settlementTotalAmount?: string;
  /** 商户类型*/
  merchantType?: MerchantType;
  /** 店铺 */
  shopName?: string;
  /**
   * 分摊配置
   */
  shareConfigInfo?: ShareConfigBO;
  // 收付款单字段
  /** 结算明细来源 1-手工选择结算单据 2-按指定条件结算 */
  businessDetailSource?: number;
  /** 明细结算方式 1-按条件结算 2-按客户对账单结算 */
  businessDetailSettlementType?: number;
  /** 对账单单号 */
  businessDetailStatementNo?: string;
  businessDetailStatementId?: string;
  /** 按条件结算-单据时间开始 */
  businessDetailBillTimeStart?: string;
  /** 按条件结算-单据时间结束 */
  businessDetailBillTimeEnd?: string;
  /** 按条件结算-单据类型 */
  businessDetailBillTypes?: string[];
  businessDetailBillTypeDescList?: string[];
  /** 按条件结算-业务类型 */
  businessDetailBusinessTypes?: string[];
  businessDetailBusinessTypeDescList?: string[];
}

/** 商户协同配置 */
export type TenantSynergyConf = {
  /** 是否开启协同 */
  billSynergy?: boolean;
  /** 是否允许获取账户 */
  allowGetAccountInfo?: boolean;
  /** 选中商户id */
  merchantId?: string;
};

export type FinanceAccountChangeReportCommonParams = {
  /** 供应商编号或名称/分销商编号或名称 */
  name?: string;
  /** 供应商id/分销商id */
  merchantId?: string;
  /** 单据时间 */
  billDateTime?: string;
  /** 单据类型 */
  billType?: string;
  /** 业务类型 */
  businessType?: string;
  /** 单据编号 */
  billNo?: string;
  /** 变更类型 */
  changeType?: number;
  /** 入账类型(前端使用) */
  entryType?: number;
  /** 出账类型(前端使用) */
  expenditureType?: number;
};

export type FinanceAccountChangeReportDTO = {
  /** 供应商/分销商数量 */
  merchantCount?: number;
  /** 可用总金额 */
  totalAmount?: string;
  /** 可用预收金额 */
  advanceAmount?: string;
  /** 可用信用金额*/
  creditAmount?: string;
};

export type FinanceAccountChangeReportDetailDTO = {
  /** 供应商或分销商id */
  merchantId?: string;
  /** 供应商/分销商编号 */
  merchantNo?: string;
  /** 供应商/分销商名称 */
  merchantName?: string;
  /** 可用总金额 */
  totalAmount?: string;
  /** 可用预充值金额 */
  advanceAmount?: string;
  /** 可用信用金额 */
  creditAmount?: string;
  /** 线上关联账户 */
  referAccountName?: string;
};

export type FinanceAccountChangeReportSupplierChangesDTO = {
  /** 供应商或分销商id */
  merchantId?: string;
  /** 供应商/分销商编号 */
  merchantNo?: string;
  /** 供应商/分销商名称 */
  merchantName?: string;
  /** 单据类型-枚举 */
  billType?: string;
  /** 单据类型 */
  billTypeDesc?: string;
  /** 业务类型 */
  businessTypeName?: string;
  /** 单据时间 */
  billDateTime?: string;
  /** 变更类型 */
  changeType?: number;
  /** 变更类型名称 */
  changeTypeName?: string;
  /** 预充值变更金额 */
  advanceChangeAmount?: string;
  /** 信用变更金额 */
  creditChangeAmount?: string;
  /** 变更后总金额 */
  afterChangeAmount?: string | number;
  /** 协同单号 */
  referBillId?: string;
  /** 单据编号 */
  billNo?: string;
  /** 单据id */
  billId?: string;
  /** 线上交易单号 */
  onlinePayBillNo?: string;
};

export type FinanceAccountChangesDetailVO =
  CommonTableResultVO<FinanceAccountChangeReportSupplierChangesDTO> & {
    /** 入账金额 */
    inAmount: string;
    /** 入账笔数 */
    inCount: number;
    /** 出账金额 */
    outAmount: string;
    /** 出账笔数 */
    outCount: number;
  };

export type FinanceAccountChangeReportChangesResDTO = {
  beforeAmount?: string;
  pageBeforeAmount?: string;
  page?: CommonTableResultVO<FinanceAccountChangeReportSupplierChangesDTO>;
};
