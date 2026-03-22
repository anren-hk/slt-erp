import type { TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { SystemLogType } from '@slt/utils';
import type { TableRequestConfig } from '../table/types';
import type React from 'react';

export type OperationLogModalProps = {
  tableId: string;
  /** 列数据id */
  id?: string;
  /** 是否特殊日志类型(目前仅图书标品) */
  isSpecialType?: boolean;
  /** 操作模块(菜单名称) */
  operateModule: string;
  /** 操作模块集合 */
  operateModuleList?: string[];
  /** 查询来源 1-Erp 2-Boss */
  searchSource: SystemLogType;
  /** 不传则使用默认接口 */
  requestConfig?: TableRequestConfig<CommonRecord, CommonRecord>;
  /** 额外的参数 */
  extraParams?: CommonRecord;
  /**
   * 表格rowKey
   * @default id
   */
  rowKey?: string;
  /** 弹窗title */
  modalTitle?: string;
  /** 自定义modal trigger */
  trigger?: (onClick: () => void) => React.ReactNode;
  /** 按扭文案 */
  triggerText?: React.ReactNode;
  /** 隐藏弹窗按钮
   * @default false
   */
  hideBtn?: boolean;
  /** 自定义表格列内容 */
  columns?: (
    columns: Array<TableColumnType<CommonRecord>>,
  ) => Array<TableColumnType<CommonRecord>>;
};

export type OperationLogModalRef = {
  showModal: () => void;
  closeModal: () => void;
};

/** 操作日志业务类型 */
export enum OperationLogType {
  '图书标品' = 1,
}
