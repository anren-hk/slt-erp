import type { ExpensePurposeType } from '@/constants/billTypeAndBusinessTypeOptions';
import type { ShopListDTO } from '@/hooks/useShopList';
import type { IOption, UploadFile } from '@slt/base-ui';
import type {
  ContrastRecordRespVO,
  ExpenseAndOtherIncomeBillDetailListParams,
} from '@slt/services';
import type {
  BillBusinessType,
  BillTypeEnum,
  FinanceBillStatusType,
} from '@slt/utils';
import type { Dayjs } from 'dayjs';

export enum ApportionDetailTypeEnum {
  '自动分摊' = 1,
  '手动分摊' = 2,
}

export enum ApportionTypeEnum {
  '按单据分摊' = 1,
  '按店铺分摊' = 2,
}

export enum ApportionMethodByBillEnum {
  '单据金额（即订单付款金额）' = 1,
  '平均分摊（费用总金额/单据数）' = 2,
}

export enum ApportionMethodByShopEnum {
  '单据金额（即订单付款金额）' = 1,
  '平均分摊（费用总金额/店铺数）' = 2,
}

export type AutoConditionFormValues = {
  billTimeRange?: [Dayjs, Dayjs];
  /**
   * 单据结束时间
   */
  billEndTime?: Dayjs;
  /**
   * 单据开始时间
   */
  billStartTime?: Dayjs;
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
};

export type ManualShareDataFormValues = {
  timeRange?: [Dayjs, Dayjs];
  /**
   * 单据结束时间
   */
  endTime?: Dayjs;
  /**
   * 分摊单据金额列表
   */
  shareBillAmountList?: ContrastRecordRespVO[];
  /**
   * 分摊店铺金额列表
   */
  shareShopAmountList?: ShopListDTO[];
  /**
   * 单据开始时间
   */
  startTime?: Dayjs;
};

export type ShareConfigInfoFormValues = {
  /**
   * 分摊方式（1.自动分摊，2.手动分摊）
   */
  shareMode: ApportionDetailTypeEnum;
  /**
   * 分摊类型（1.按单据，2.按店铺）
   */
  shareType: ApportionTypeEnum;
  /**
   * 分摊方式（1.单据金额，2.平台分摊）
   */
  shareWay: ApportionMethodByBillEnum | ApportionMethodByShopEnum;
  /**
   * 自动分摊单据查询条件
   */
  autoCondition?: AutoConditionFormValues;
  /**
   * 手动分摊数据
   */
  manualShareData?: ManualShareDataFormValues;
};

export type BaseBillFormValues = {
  /** 单据编号 */
  billNo: string;
  /** 单据类型 */
  billType?: BillTypeEnum;
  /** 单据状态 */
  billStatus?: FinanceBillStatusType;
  /** 单据日期 */
  billDateTime: Dayjs;
  /** 业务类型 */
  businessType: BillBusinessType;
  /** 费用用途 */
  expensePurpose: ExpensePurposeType;
  /** 基本信息店铺 */
  shopId?: IOption;
  /** 结算单位 */
  customer?: IOption;
  /** 到期时间 */
  settlementTime?: Dayjs;
  /** 业务员 */
  salesMan?: IOption;
  /** 部门 */
  departmentIdList?: string[];
  /** 单据备注 */
  remark?: string;
  /** 收/付款账户 */
  settleAccount?: IOption;
  /** 收/付款金额 */
  totalAmount?: number;
  /** 结算方式 */
  settlement?: IOption;
  /** 制单人 */
  createUserName?: string;
  /** 制单时间 */
  gmtCreate?: string;
  /** 保存时间 */
  gmtModified?: string;
  /**  */
  prePayment?: number;
  /** 费用/收入项目明细 */
  detailList?: ExpenseAndOtherIncomeBillDetailListParams[];
  /** 单据附件 */
  billAttachmentList?: UploadFile[];
  shareConfigInfo?: ShareConfigInfoFormValues;
};

/** 操作类型 */
export type BaseBillOperationType = 'add' | 'edit' | 'view';
