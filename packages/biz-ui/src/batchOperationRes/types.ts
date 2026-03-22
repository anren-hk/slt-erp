import type { AntdTableColumnType, ModalProps } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type {
  BatchOperationFailListVO,
  BatchOperationResultVO,
} from '@slt/services';
import type { ReactNode } from 'react';

export type BatchOperationFailTableData = {
  id: string;
  reason: string;
};

export type BatchOperationConfirmParams<
  DataType extends BatchOperationResultVO,
> = {
  tableId: string;
  /** 批量操作结果 */
  response: NetQueryDataType<DataType>;
  /** 操作的数据名称（默认"失败数据"） */
  dataName?: string;
  continueName?: string;
  /** 在表格上方展示一些自定义的描述信息 */
  extraContent?: ReactNode;
  /** 操作名 */
  optName?: string;
  /**
   * 复制失败数据取值的字段名
   * @default no
   */
  copyKey?: string;
  /** 成功提示信息 */
  successMsg?: string;
  modalProps?: Partial<ModalProps>;
  /** 自定义头部内容 */
  customizeHeaderContent?: ReactNode;
  showPartitionTitle?: boolean;
  tablePartitionClassName?: string;
  /** 操作结果列表 */
  getTableColumns?: (
    original: Array<AntdTableColumnType<BatchOperationFailListVO>>,
  ) => Array<AntdTableColumnType<BatchOperationFailListVO>>;
  reload?: () => void;
  /** 批量操作二次弹窗关闭回调 */
  onCancel?: () => void;
  /***继续操作回调，当 failList 中存在 continueFlag 为 true 的记录时调用 */
  continueCallback?: (continueFlag: boolean) => Promise<void>;
  /***是否展示index
   * @default true
   */
  showIndex?: boolean;
};

/** 批量操作结果弹窗 - 共享参数 */
export type BatchQueryConfirmParams = {
  /** 操作成功提示内容 */
  successMessage?: string;
  /** 弹窗宽度 */
  width?: number | string;
  /** 操作名 */
  optName?: string;
  /** 批量操作完成执行方法 */
  onOk?: () => void;
};
