import type { IOption, UploadFile } from '@slt/base-ui';
import type {
  ExpenseAndOtherIncomeBillDetailListParams,
  FinanceAdvanceFinanceBillGetDTO,
} from '@slt/services';
import type {
  BillBusinessType,
  BillTypeEnum,
  CommonSelectEnum,
} from '@slt/utils';
import type { Dayjs } from 'dayjs';

export type FinanceAdvanceFinanceBillFrom = Omit<
  Partial<FinanceAdvanceFinanceBillGetDTO>,
  'detailList' | 'billAttachmentList'
> & {
  id?: string;
  prePayment?: number;
  customer?: CommonSelectEnum<string>;
  salesManId?: string;
  departmentId?: string | string[];
  salesMan: CommonSelectEnum<string>;
  nextBillRemark?: string;
  billDateTime?: Dayjs;
  detailList?: (ExpenseAndOtherIncomeBillDetailListParams & {
    businessDetailSettlementType?: CommonSelectEnum<string>;
  })[];
  discount?: number;
  billAttachmentList?: UploadFile[];
  /** 结算明细类型 */
  businessDetailSource: SettlementDetailTypeEnum;
  /** 结算方式 */
  businessDetailSettlementType:
    | SettlementTypeBySupplierEnum
    | SettlementTypeByClientEnum;
  /** 时间范围 */
  businessDetailBillTime?: [Dayjs, Dayjs];
  businessDetailBillTimeStart?: string;
  businessDetailBillTimeEnd?: string;
  /** 单据类型 */
  businessDetailBillTypes: BillTypeEnum[];
  /** 业务类型 */
  businessDetailBusinessTypes: BillBusinessType[];
  /** 客户/供应商对账单id */
  businessDetailStatementId?: IOption;
  businessDetailContrastBillNo?: string;
};

export enum SettlementDetailTypeEnum {
  手工选择结算 = 1,
  按指定条件结算 = 2,
}

/** 客户对账单的结算类型 */
export enum SettlementTypeByClientEnum {
  按条件结算 = 1,
  按客户对账单结算 = 2,
}
/** 供应商对账单的结算类型 */
export enum SettlementTypeBySupplierEnum {
  按条件结算 = 1,
  按供应商对账单结算 = 2,
}
