import type { TableColumnType } from '@slt/base-ui';
import type { StrOption } from '@slt/base-ui';
import type {
  PurchaseBillBasicFormValues,
  PurchaseBillGoodsDTO,
  PurchaseBillWatchFieldsFormValues,
} from '@slt/services';
import type {
  BillBusinessType,
  BillCreateTypeEnum,
  BillTypeEnum,
  CommonBillStatusType,
  CommonSelectEnum,
} from '@slt/utils';

export type InWarehouseInfoProps = {
  sourceBillType?: BillTypeEnum;
  type: string;
  id?: string;
};
export type BottomViewProps = {
  /**采购入库单id */
  billId?: string;
  isLoading: boolean;
  inputVal: string;
  filteredDataSource: PurchaseBillGoodsDTO[];
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleQuery: () => void;
  handleReset: () => void;
  detailColumns: TableColumnType<PurchaseBillGoodsDTO>[];
};
export type ReceiptDetailProps = {
  isLoading: boolean;
  inputVal: string;
  filteredDataSource: PurchaseBillGoodsDTO[];
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleQuery: () => void;
  handleReset: () => void;
  detailColumns: TableColumnType<PurchaseBillGoodsDTO>[];
};

/**商品信息价格明细数据 */
export type PurchaseBillDetailDTO = PurchaseBillGoodsDTO;

/**0:待处理、1:处理中、2:处理成功、3:处理失败,如果status为2， */
export enum PurchaseBillStatus {
  /**待处理 */
  待处理 = 0,
  /**处理中 */
  处理中 = 1,
  /**处理成功 */
  处理成功 = 2,
  /**处理失败 */
  处理失败 = 3,
}

/** 采购入库单单据表单 */
export type PurchaseInWarehouseBillDetailInfo = PurchaseBillBasicFormValues &
  PurchaseBillWatchFieldsFormValues & {
    /** 业务类型 */
    businessType?: BillBusinessType;
    /** 业务对象 */
    bizUserId?: number;
    /** 付款账户 */
    paymentAccount?: string;
    /** 结算方式 */
    settlementType?: string;
    /** 单据状态 */
    billStatus?: CommonBillStatusType;
    /** 制表人 */
    createUserName?: string;
    /** 制表时间 */
    gmtCreate?: string;
    /** 保存时间 */
    gmtModified?: string;
    /** 单据创建来源 */
    billCreateType?: BillCreateTypeEnum;
    /**仓库 */
    warehouseId?: CommonSelectEnum<string>;
  };

export type WarehouseIdType =
  | (StrOption & {
      cloudWarehouseDockingId?: string;
    } & CommonSelectEnum<string>)
  | undefined;
