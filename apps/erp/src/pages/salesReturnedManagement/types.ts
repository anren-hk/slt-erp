import type {
  AddressRecognitionItem,
  BasicSaleBillDetailDTO,
} from '@slt/services';

// salesReturnedAddEdit/types.ts
import type { IOption } from '@/components/biz';
import type { TableColumnType } from '@slt/base-ui';
import type { BillBusinessType } from '@slt/utils';
export type SalesReturnedInfoProps = {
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

export type ReceiptDetailProps = {
  /**销售出库单id */
  billId?: string;
  /**供应商名称 */
  supplierName?: string;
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

// 基本信息表单字段
export interface SalesReturnBaseInfoFormFields {
  /** 单据日期 */
  billDateTime: Date;
  /** 单据编号 */
  billNo: string;
  /** 业务类型 */
  businessType: BillBusinessType;
  /** 店铺ID */
  shopId: {
    label: string;
    value: string;
  };
  /** 退货客户 */
  consumerId?: IOption;
  /** 退回仓库 */
  warehouseId: {
    label: string;
    value: string;
  };
  /** 业务员 */
  salesManId?: {
    label: string;
    value: string;
  };
  /** 部门 */
  departmentId?: string[];
  /** 买家账号 */
  buyerAccount?: string;
  /** 退货物流 */
  logisticsCompanyId?: {
    label: string;
    value: string;
  };
  /** 物流单号 */
  logisticsNo?: string;
  /** 单据备注 */
  remark?: string;
  settlementTime?: string;
  supplier?: IOption;
}

// 收货信息表单字段
export interface ExpressInfoFormFields {
  /** 收货人名称 */
  consigneeName?: string;
  /** 手机号 */
  consigneePhone?: string;
  /** 电话 */
  consigneeTelephone?: string;
  /** 地址 */
  consigneeAddressId?: AddressRecognitionItem[] | null;
  /** 详细地址 */
  consigneeDetailAddress?: string;
  /** AI地址识别 */
  aiAddress?: string;
}

// 财务信息表单字段
export interface FinanceInfoFormFields {
  /** 优惠金额 */
  discountAmount: number;
  /** 付款金额 */
  payableAmount: number;
  /** 退运费收入 */
  returnFreightIncomeAmount?: number;
  /** 付款账户 */
  payableAccountId?: string;
  /** 结算方式 */
  payableSettlementType?: string;
  /** 本单应收 */
  discountTotalAmount?: number;
  /** 本单欠款 */
  payableArrears: number;

  // /** 此前应收 */
  // preReceivableAmount?: number;
  // /** 合计应收 */
  // totalReceivableAmount?: number;
}

// 商品明细表单字段
export interface GoodsListFormFields {
  /** 商品列表 */
  goodsList: SaleBillDetailDTO[];
}

// 完整的销售退货单表单类型
export interface SalesReturnedFormFields
  extends SalesReturnBaseInfoFormFields,
    ExpressInfoFormFields,
    FinanceInfoFormFields,
    GoodsListFormFields {}

// 页面Hook返回值
export interface UseSalesReturnedInfoReturn {
  /** 是否为详情页面 */
  isDetail: boolean;
  /** 业务类型 */
  businessType?: string;
  /** 客户信息 */
  consumerId?: {
    label: string;
    value: string;
  };
  /** 单据编号重复检查引用 */
  billNoRepeatRef: React.RefObject<string | null>;
  /** 保存失败原因弹窗引用 */
  saveFailedReasonModalRef: React.RefObject<any>;
  /** 可编辑表格引用 */
  editableTableRef: React.RefObject<any>;
  /** 地址级联选择器引用 */
  addressCascaderRef: React.RefObject<any>;
  /** 页面类型 */
}
