import type { TableColumnType } from '@slt/base-ui';
import type { PurchaseBillGoodsDTO } from '@slt/services';

export type ProcurementReturnInfoProps = {
  type: string;
  id?: string;
  getWarehouseIsCloud: (v: string) => Promise<void>;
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
