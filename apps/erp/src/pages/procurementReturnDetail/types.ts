import type { StrOption } from '@slt/base-ui';
import type {
  PurchaseBillBasicFormValues,
  PurchaseBillWatchFieldsFormValues,
} from '@slt/services';
import type {
  BillCreateTypeEnum,
  DockingCloudWHBillStatusType,
} from '@slt/utils';

/** 采购退货单单据表单 */
export type PurchaseReturnBillDetailInfo = PurchaseBillBasicFormValues &
  PurchaseBillWatchFieldsFormValues & {
    /** 物流公司 */
    logisticsCompanyId?: StrOption;
    /** 物流单号 */
    logisticsNo?: string;
    /** 收款账户 */
    paymentAccount?: string;
    /** 结算方式 */
    settlementType?: string;
    /** 收货人姓名 */
    receiveContacts?: string;
    /** 手机号 */
    receiveMobile?: string;
    /** 地址 */
    receiveAddressInfo?: {
      /** 省市区 */
      region?: StrOption[];
      /** 详细地址 */
      detailAddress?: string;
    };
    /** 单据状态 */
    billStatus: DockingCloudWHBillStatusType;
    /** 制表人 */
    createUserName?: string;
    /** 制表时间 */
    gmtCreate?: string;
    /** 保存时间 */
    gmtModified?: string;
    /** 单据创建来源 */
    billCreateType?: BillCreateTypeEnum;
    /** 外部单号，推送奇门的单据就有外部单号 */
    extOriginalId?: string;
  };
