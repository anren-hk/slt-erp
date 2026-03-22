import type { EditableTableColumnType, TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, ExportBusinessType } from '@slt/biz-ui';

export type ExportOrderProps<
  T extends CommonRecord,
  P extends CommonRecord,
  D extends CommonRecord,
> = {
  /**
   * 是否展示收货信息配置
   * @default false
   */
  showReceiptInfo?: boolean;
  /** 弹窗主题（订单、单据、售后单等） */
  theme: string;
  /** 导出类型 */
  exportType: ExportBusinessType;
  /** 导出范围为选中订单是，需要的idList字段名。如：saleOrderIdList */
  idListKey: string;
  tableRef: React.RefObject<BizTableRef<T>>;
  listColumns: TableColumnType<T>[];
  detailColumns: EditableTableColumnType<D>[] | TableColumnType<D>[];
  /** 收货信息字段，不传默认使用constants文件中的默认receiverInfoColumns */
  receiverInfoColumns?: TableColumnType<T>[];
  queryParams: P;
  showExportConfig?: boolean;
  extraValues?: Record<string, any>;
  tableId: string;
  detailTableId: string;
};

export type ExportCheckCallbackParams = {
  /**验证码 */
  code: string;
  /**手机号 */
  mobile?: string;
};

export type ExportCheckParams = {
  exportVerificationDTO: {
    verificationType: number; //短信验证固定传1
    smsCodeScene: number; //数据导出固定传9
  } & ExportCheckCallbackParams;
};

export type ExportFormParams = {
  /**导出范围 1：选中订单、2：查询条件 */
  orderRangeType: number;
  /**是否包含收货信息 1：不包含、2：包含*/
  includeReceiptInfo: number;
  /**组合商品 1：按组合导出、2：按组合明细导出*/
  bomExportType?: number;
};
