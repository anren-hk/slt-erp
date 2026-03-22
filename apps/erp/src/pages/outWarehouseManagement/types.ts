import type { IOption, TableColumnType } from '@slt/base-ui';
import type { BasicSaleBillDetailDTO } from '@slt/services';
import type { BillBusinessType } from '@slt/utils';
import type { Dayjs } from 'dayjs';

export type OutWarehouseInfoProps = {
  type: string;
  id?: string;

  getWarehouseIsCloud: (v: string) => Promise<void>;
};

export type BottomViewProps = {
  /**销售出库单id */
  billId?: string;
  isLoading: boolean;
  inputVal: string;
  filteredDataSource: SaleBillDetailDTO[];
  detailColumns: TableColumnType<SaleBillDetailDTO>[];
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleQuery: () => void;
  handleReset: () => void;
};

export type ReceiptDetailProps = { refresh?: boolean } & BottomViewProps;

export type RelevanceBillProps = {
  /**销售出库单id */
  billId?: string;
  /** 控制刷新 */
  refresh?: boolean;
};

/**商品信息价格明细数据 */
export type SaleBillDetailDTO = BasicSaleBillDetailDTO & {
  uid: string;
  /**是否是子商品 */
  isChild?: boolean;
  /**子商品展开/收起 */
  expand?: boolean;
  [key: string]: any;
};

export type BaseInfoFormConfigsType = {
  /** 收货人名称*/
  consigneeName?: string;
  /** 手机号*/
  consigneePhone?: string;
  /** 电话*/
  consigneeTelephone?: string;
  /** 地址*/
  consigneeAddressId?: string;
  /** 详细地址*/
  consigneeDetailAddress?: string;
};

export type FinanceInfoConfigsType = {
  /** 优惠金额 */
  discountAmount?: number;
  /** 运费收入 */
  freightAmount?: number;
  /** 本单应收 */
  discountTotalAmount?: number;
  /** 收款金额 */
  receivedAmount?: number;
  /** 收款账户 */
  receivedAccountId?: string;
  /** 结算方式 */
  receivedSettlementType?: string;
  /** 本单欠款 */
  receivedArrears?: number;
  /** 使用预收 */
  prepaidPayment?: number;
};

export type OutWarehouseFormValues = {
  /**业务类型 */
  businessType: BillBusinessType;
  /**单据编号 */
  billNo?: string;
  /**单据日期 */
  billDateTime?: Dayjs;
  /**店铺 */
  shopId?: { label: string; value: string };
  /**客户 */
  consumerId?: { label: string; value: string };
  /**业务对象 */
  bizUserName?: string;
  /**还款到期时间 */
  settlementTime?: string;
  /**仓库 */
  warehouseId?: IOption;
  supplier?: IOption;
  /**业务员 */
  salesManId?: string;
  /**部门 */
  departmentId?: string[];
  /**买家账号 */
  buyerAccount?: string;
  /**物流公司 */
  logisticsCompanyId?: string;
  /**物流单号 */
  logisticsNo?: string;
  /**单据备注 */
  remark?: string;
  /**收货人名称 */
  consigneeName?: string;
  /**手机号 */
  consigneePhone?: string;
  /**电话 */
  consigneeTelephone?: string;
  /**地址 */
  consigneeAddressId?: string | IOption[];
  /**详细地址 */
  consigneeDetailAddress?: string;
  goodsList?: SaleBillDetailDTO[];
  /**使用预收 */
  prepaidPayment?: number;
  /**使用预付 */
  advancePayment?: number;
  /**优惠金额 */
  discountAmount?: number;
  /**运费收入 */
  freightAmount?: number;
  /**本单应收 */
  discountTotalAmount?: number;
  /**收款金额 */
  receivedAmount?: number;
  /**收款账户 */
  receivedAccountId?: string;
  /**结算方式 */
  receivedSettlementType?: string;
  /**本单欠款 */
  receivedArrears?: number;
};
