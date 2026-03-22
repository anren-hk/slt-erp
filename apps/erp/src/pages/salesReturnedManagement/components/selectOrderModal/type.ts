import { retainNumberTwoDecimal, type CommonRecord } from '@slt/base-utils';
import type { TableColumnType } from '@slt/base-ui';
import type { YTRequest } from '@slt/net';
import { type SaleOrderGoodsDetailDTO } from '@slt/services';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
export interface IProps {
  /**选择类型
   * @default goods */
  type?: 'bill' | 'goods';
  message?: string;

  search?: Record<string, any>;
  triggerTitle?: React.ReactNode | string;
  title?: string;
  btnText?: string;
  // 主表格配置
  mainTableOptions?: MainTableOptions;
  // 子表格配置
  subTableOptions?: SubTableOptions;
  /***选中的数据id**/
  value?: OrderSelectGoods[];
  onSelectedGoodsChange?: (value: SaleBillDetailDTO[]) => void;
  onSelectedBillsChange?: (value: CommonRecord[]) => void;
}

export interface MainTableOptions {
  request?: (params?: any) => Promise<YTRequest<any>>;
  extraParams?: Record<string, any>;
  rowKey?: string;
  columns?: TableColumnType<CommonRecord>[];
  rowSelectionType?: 'radio' | 'checkbox';
  defaultCheckedKeys: Array<string>;
  show: boolean;
}

export interface SubTableOptions extends MainTableOptions {
  parentRowKey?: string;
}

export interface OrderSelectGoods extends SaleOrderGoodsDetailDTO {
  // 是否选中
  isSelected?: boolean;
  billId?: string;
}
