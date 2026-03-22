import type { StrOption, TableColumnType } from '@slt/base-ui';
import type {
  BillPurchasePageQueryParams,
  PurchaseBillBasicFormValues,
  PurchaseBillGoodsDTO,
  PurchaseBillWatchFieldsFormValues,
} from '@slt/services';
import type { CommonBillStatusType } from '@slt/utils';
import type { Dayjs } from 'dayjs';

export type PurchaseOrderInfoProps = {
  type: string;
  id?: string;
  getWarehouseIsCloud: (id: string) => Promise<void>;
};
export type BottomViewProps = {
  /**采购订单id */
  billId?: string;
  isLoading: boolean;
  inputVal: string;
  filteredDataSource: PurchaseBillGoodsDTO[];
  detailColumns: TableColumnType<PurchaseBillGoodsDTO>[];
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleQuery: () => void;
  handleReset: () => void;
};
export type ReceiptDetailProps = {
  isLoading: boolean;
  inputVal: string;
  filteredDataSource: PurchaseBillGoodsDTO[];
  detailColumns: TableColumnType<PurchaseBillGoodsDTO>[];
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleQuery: () => void;
  handleReset: () => void;
};

/**商品信息价格明细数据 */
export type PurchaseBillDetailDTO = PurchaseBillGoodsDTO;

/**收货状态枚举 */
export enum ReceiveStatus {
  /**待收货 */
  WAITING = 1,
  /**部分收货 */
  PARTIAL = 2,
  /**全部收货 */
  COMPLETED = 3,
  /**超额收货 */
  OVER = 4,
}

/**收货状态文本 */
export const ReceiveStatusText = {
  [ReceiveStatus.WAITING]: '待收货',
  [ReceiveStatus.PARTIAL]: '部分收货',
  [ReceiveStatus.COMPLETED]: '全部收货',
  [ReceiveStatus.OVER]: '超额收货',
};

export type PurchaseOrderListSearchFormValues = Omit<
  BillPurchasePageQueryParams,
  'departmentId' | 'billType'
> & {
  billDateTime?: Dayjs;
  departmentIdList?: string[];
};

/** 采购订单单据表单字段 */
export type PurchaseOrderBillDetailInfo = PurchaseBillBasicFormValues &
  PurchaseBillWatchFieldsFormValues & {
    advancePayment?: number;
    /** 预计到货日期 */
    expectedArrivalTime?: Dayjs;
    /** 物流公司 */
    logisticsCompanyId?: StrOption;
    /** 物流单号 */
    logisticsNo?: string;
    /** 单据状态 */
    billStatus?: CommonBillStatusType;
    /** 制表人 */
    createUserName?: string;
    /** 制表时间 */
    gmtCreate?: string;
    /** 保存时间 */
    gmtModified?: string;
    /** 单据创建来源 */
    billCreateType?: number;
    /** 外部单号，推送奇门的单据就有外部单号 */
    extOriginalId?: string;
  };

export enum ExportType {
  '按组合导出' = 1,
  '按组合明细导出' = 2,
}
