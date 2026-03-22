import type { IOption } from '@slt/base-ui';
import type {
  BillBusinessType,
  BillTypeEnum,
  FinanceBillStatusType,
  SynergyStatusType,
} from '@slt/utils';
import type { BusinessBillDTO } from './account.interface';
import type { CommonDateType, PollingTaskStatusEnum } from '../common.types';
import type { CheckResultParams } from '../bill/purchase.interface';
import type { QueryShopListDTO } from '../basic/shop.interface';
import type { ContrastRecordRespVO } from '../basic/finance/account.type';
import type { Dayjs } from 'dayjs';
import type { BillAttachmentListTypes } from '../common.types';

export type BusinessBillListDTO = {
  billId: string;
  /** 业务单据id */
  businessBillId: string;
  /** 单据时间 */
  businessBillTime: string;
  /** 业务类型 */
  businessType: string;
  /** 客户id */
  customerId: number;
  /** 分配预收款金额 */
  receiptedAmount: number;
  /** 备注 */
  remark: string;
  settlementAmount?: number;
  arrearsAmount?: number;
  billType?: string;
  businessBillNo?: string;
  /** 业务员id */
  salesManId?: string;
  /** 部门id */
  departmentId?: string;
  /** 金额 */
  receiveAmount?: number;
};

export type BillDetailListParams = {
  /** 账户id */
  accountId?: string | number;
  /** 结算方式 */
  settlementType?: string | number;
  /** 金额 */
  amount?: string | number;
  /** 备注 */
  remark?: string;
};

export type BillDetailListDTO = BillDetailListParams & {
  key: string;
  /** 编辑单据时接口返回的明细数据id */
  id?: string;
  /** 账户名称 */
  accountName?: string;
  /** 帐户 */
  account?: IOption;
  /** 账户编码 */
  settleAccountNo?: string;
  /** 结算方式(列表下拉) */
  settleType?: IOption;
  /** 结算方式名称 */
  settlementTypeText?: string;
};

export type FinanceAdvanceFinanceBillSaveParams = {
  id?: string;
  /** 单据编号 */
  billNo?: string;
  /** 单据时间 */
  billDateTime: string;
  /** 是否确认，1-草稿 2-已确认 */
  billStatus: number;
  /** 单据类型，预收款单-YS18000 预付款单-YF19000 */
  billType?: string;
  /** 业务类型，预收款-28 预付款-29 */
  businessType?: string;
  /** 客户id */
  customerId: string | number;
  /** 部门id */
  departmentId?: string;
  /** 业务员id */
  salesManId?: string | number;
  /** 备注 */
  remark?: string;
  /** 关联单据列表 */
  businessBillList?: BusinessBillListDTO[];
  /** 明细信息 */
  detailList?: BillDetailListParams[];
  /** 合计金额 */
  totalAmount?: number | string;
  billAttachmentList?: BillAttachmentListTypes[];
};

export type FinanceBillSaveCheckErrorDTO = {
  type: number;
  errorData: { errorMsg: string };
};

export type FinanceAdvanceBillSaveCheckDTO = {
  continues: boolean;
  limitedResultList?: FinanceBillSaveCheckErrorDTO[];
};

export type FinanceAdvanceFinanceBillGetDTO = {
  /** 单据明细 */
  detailList: Omit<BillDetailListDTO, 'key'>[];
  /** 单据日期 */
  billDateTime?: string;
  /** 单据编号 */
  billNo?: string;
  /** 供应商/客户 */
  customerId?: string;
  customerName?: string;
  /** 业务员 */
  salesManId?: string;
  salesManName?: string;
  /** 单据备注 */
  remark?: string;
  /** 单据类型 */
  billType?: string;
  /** 单据状态(已确认、草稿) */
  billStatus?: number;
  /**  */
  businessType?: string;
  /** 制单人名称 */
  createUserName?: string;
  /** 单据创建时间 */
  gmtCreate?: string;
  /** 单据修改时间 */
  gmtModified?: string;
  /** 部门 */
  departmentCascadeIdList?: string[];
  /** 协同状态 */
  synergyStatus?: SynergyStatusType;
  /** 协同单据-审核拒绝原因 */
  rejectReason?: string;
  businessBillList?: BusinessBillListDTO[];
  billAttachmentList?: BillAttachmentListTypes[];
};

export type ExpenseAndOtherIncomeBillDetailListParams = {
  rowNo?: number;
  tempId: string;
  account?: IOption;
  accountId?: string | number;
  accountName?: string;
  accountNo?: string;
  amount?: number;
  remark?: string;
  // settlementType?: string;
};

/** 费用单、其他收入单新增编辑参数 */
export type ExpenseAndOtherIncomeBillParams = {
  id?: string;
  businessType?: string;
  billType?: BillTypeEnum;
  customerId?: string | number;
  salesManId?: string | number;
  settleAccountId?: string | number;
  settlementType?: string | number;
  billStatus?: FinanceBillStatusType;
  billDateTime?: string;
  detailList?: ExpenseAndOtherIncomeBillDetailListParams[];
  departmentId?: string;
  settlementTime?: string;
  billAttachmentList?: BillAttachmentListTypes[];
};

/** 收付款单、预收付款单 审核及审核前校验 参数 */
export type FinanceBillReviewParams = {
  id: string;
  /** 2-审核通过; 3-审核拒绝 */
  status: number;
  rejectReason?: string;
};

export type AutoConditionFormValues = {
  billTimeRange?: [CommonDateType, CommonDateType];
  /**
   * 单据结束时间
   */
  billEndTime?: CommonDateType;
  /**
   * 单据开始时间
   */
  billStartTime?: CommonDateType;
  /**
   * 单据类型
   */
  billTypeList?: BillTypeEnum[];
  /**
   * 业务类型
   */
  businessTypeList?: BillBusinessType[];
  /**
   * 店铺id列表
   */
  shopIds?: IOption[];
  shopInfoList?: IOption[];
};

export type FinanceBillQueryOrderDTO = {
  id: string;
  billNo: string;
  businessType?: BillBusinessType;
  billType?: BillTypeEnum;
  billDateTime?: string;
  customerId?: string;
  customerName?: string;
  salesManId?: string;
  salesManName?: string;
  departmentCascadeIdList?: string[];
  settleAccountId?: string;
  settleAccountName?: string;
  settlementType?: number;
  settlementTypeName?: string;
  settlementTime?: string;
  merchantType?: number;
  detailList?: ExpenseAndOtherIncomeBillDetailListParams[];
  shopId?: string;
  shopName?: string;
  businessBillList?: BusinessBillDTO[];
  billAttachmentList?: BillAttachmentListTypes[];
  expensePurpose: number;
  shareConfigInfo: {
    /**
     * 自动分摊单据查询条件
     */
    autoCondition?: AutoConditionFormValues;
    /**
     * 手动分摊数据
     */
    manualShareData?: ManualShareData;
    /**
     * 分摊方式（1.自动分摊，2.手动分摊）
     */
    shareMode: 1 | 2;
    /**
     * 分摊类型（1.按单据，2.按店铺）
     */
    shareType: 1 | 2;
    /**
     * 分摊方式（1.单据金额，2.平台分摊）
     */
    shareWay: 1 | 2;
  };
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
};
/** 费用明细 */
export type Detail = {
  /**
   * 帐户id
   */
  accountId?: string | number;
  /**
   * 金额
   */
  amount?: number;
  id?: string | number;
  /**
   * 备注
   */
  remark?: string;
  rowNo?: string | number;
};

/**
 * 自动分摊单据查询条件
 */
export type AutoCondition = {
  billTimeRange?: [CommonDateType, CommonDateType];
  /**
   * 单据结束时间
   */
  billEndTime?: CommonDateType;
  /**
   * 单据开始时间
   */
  billStartTime?: CommonDateType;
  /**
   * 单据类型
   */
  billTypeList?: BillTypeEnum[];
  /**
   * 业务类型
   */
  businessTypeList?: BillBusinessType[];
  /**
   * 店铺id列表
   */
  shopIds?: string[];
};

export type CategoryShareAmount = {
  /**
   * 费用项目id
   */
  categoryId?: number;
  /**
   * 费用项目名称
   */
  categoryName?: string;
  /**
   * 费用项目编号
   */
  categoryNo?: string;
  /**
   * 分摊金额
   */
  shareAmount?: number;
};

export type ShareBillAmount = {
  /**
   * 单据id
   */
  billId?: number;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据类型
   */
  billType?: string;
  /**
   * 单据类型描述
   */
  billTypeName?: string;
  /**
   * 业务类型描述
   */
  businessName?: string;
  /**
   * 业务类型
   */
  businessType?: number;
  /**
   * 分摊金额列表
   */
  categoryShareAmountList?: CategoryShareAmount[];
  departmentId?: number;
  /**
   * 部门
   */
  departmentName?: string;
  /**
   * 单据金额
   */
  receivableAmount?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 内部单号
   */
  resourceBillNo?: string;
  /**
   * 线上交易单号
   */
  resourceOnlineBillNo?: string;
  /**
   * 原始单号
   */
  resourcePlatformBillNo?: string;
  salesManId?: number;
  /**
   * 业务原
   */
  salesManName?: string;
  shopId?: number;
  /**
   * 店铺名称
   */
  shopName?: string;
};

export type ShareShopAmount = {
  /**
   * 分摊金额列表
   */
  categoryShareAmountList?: CategoryShareAmount[];
  /**
   * 店铺状态
   */
  enableStatus?: boolean;
  /**
   * 店铺平台id
   */
  extShopId?: string;
  /**
   * 店铺平台名称
   */
  extShopName?: string;
  platformType?: number;
  /**
   * 平台类型描述
   */
  platformTypeDesc?: string;
  /**
   * 店铺id
   */
  shopId?: number;
  /**
   * 店铺名称
   */
  shopName?: string;
  /**
   * 店铺简称
   */
  shortName?: string;
};

/**
 * 手动分摊数据
 */
export type ManualShareData = {
  timeRange?: [CommonDateType, CommonDateType];
  /**
   * 单据结束时间
   */
  endTime?: CommonDateType;
  /**
   * 分摊单据金额列表
   */
  shareBillAmountList?: ContrastRecordRespVO[];
  /**
   * 分摊店铺金额列表
   */
  shareShopAmountList?: QueryShopListDTO[];
  /**
   * 单据开始时间
   */
  startTime?: CommonDateType;
  /**
   * 1、有明细数据
   * 0、无明细数据
   */
  hasShareDetail?: 1 | 0;
};

/** 分摊明细 */
export type ShareConfigBO = {
  /**
   * 自动分摊单据查询条件
   */
  autoCondition?: AutoCondition;
  /**
   * 手动分摊数据
   */
  manualShareData?: ManualShareData;
  /**
   * 分摊方式（1.自动分摊，2.手动分摊）
   */
  shareMode: 1 | 2;
  shareModeText?: string;
  /**
   * 分摊类型（1.按单据，2.按店铺）
   */
  shareType: 1 | 2;
  shareTypeText?: string;
  /**
   * 分摊方式（1.单据金额，2.平台分摊）
   */
  shareWay: 1 | 2;
  shareWayText?: string;
};

export type FinanceExpenseAndOtherIncomeBillSaveDTO = {
  /**
   * 单据时间
   */
  billDateTime?: CommonDateType;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据状态
   * 1-草稿 2-确认
   */
  billStatus?: number;
  /**
   * 单据类型
   */
  billType: string;
  shopId?: string | number;
  /**
   * 业务类型
   */
  businessType: BillBusinessType;
  /**
   * 结算单位
   */
  customerId?: string | number;
  /**
   * 部门id
   */
  departmentId?: string | number;
  /**
   * 明细
   */
  detailList?: Detail[];
  /**
   * 费用用途 1-采购费用 2-销售费用 3-库存费用 4-管理费用
   */
  expensePurpose?: number;
  /**
   * 单据id
   */
  id?: string | number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 业务员id
   */
  salesManId?: string | number;
  /**
   * 结算账户id
   */
  settleAccountId?: string | number;
  /**
   * 结算到期时间
   */
  settlementTime?: string;
  /**
   * 结算方式
   */
  settlementType?: string | number;
  /**
   * 分摊配置
   */
  shareConfigInfo?: ShareConfigBO;
  /**
   * 总金额
   */
  totalAmount?: number;
};

/** 费用单异步创建结果 */
export type FinanceExpenseFinishCheckVO = {
  /**
   * 任务状态 1-执行中 2-完成 3-失败
   */
  taskStatus?: PollingTaskStatusEnum;
  customerName?: string;
  failResult?: CheckResultParams;
  billId?: string;
  billNo?: string;
};
