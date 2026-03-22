import type {
  AuthId,
  ButtonProps,
  MenuProps,
  ModalFuncProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ReactNode, RefObject } from 'react';
import type { BatchOperationConfirmParams } from '../batchOperationRes/types';
import type {
  BatchResultFalseConfirmFunc,
  BatchResultTrueConfirmFunc,
} from '../operationConfirm/types';
import type { BizTableRef } from '../table/types';

export type BatchDropdownProps<DataType extends CommonRecord> = {
  tableRef?: RefObject<BizTableRef<DataType>>;
  /** 额外的批量操作 */
  batchItems?: Array<BatchItemProps<DataType>>;
  /** 额外的自定义操作 */
  customItems?: {
    /** 在 启用/禁用/删除 之前 */
    before?: DropdownMenuProps;
    /** 在 启用/禁用/删除 之后 */
    after?: DropdownMenuProps;
  };
  /** 展示启用按扭 */
  enableProps?: InternalItemProps<DataType>;
  /** 展示停用按扭 */
  disableProps?: InternalItemProps<DataType>;
  /** 展示删除按扭 */
  deleteProps?: InternalItemProps<DataType>;
  /** 刷新操作 */
  reload?: () => void | Promise<void>;
  /** 空数据提示语 */
  emptyMessage?: string;
  /** 是否禁用 */
  disable?: boolean;
  /** 按扭标题 */
  title?: string;
  /** 按扭样式 */
  buttonProps?: ButtonProps;
  /** 已选列（未传tableRef时使用） */
  selectedRowKeys?: Array<string>;
  /**自定义入口 */
  customTitle?: ReactNode;
};

/** 启用/禁用/删除 所需参数 */
export type InternalItemProps<DataType extends CommonRecord> = {
  title?: ReactNode;
  /** 提示内容(特殊情况需提示其他内容时) */
  content?: ReactNode;
  /** 操作成功提示 */
  successMsg?: string;
  /** 操作失败提示 */
  errorMsg?: string;
  /** 权限配置 */
  authId?: AuthId;
  /** 操作名称 */
  optName?: string;
  /** 是否为异步操作
   * @default false
   */
  isAsync?: boolean;

  getTableColumns?: BatchOperationConfirmParams<DataType>['getTableColumns'];
} & (
    | {
      /** 返回值是否是批量格式 */
      batchResult: true;
      tableId: string;
      /** 复制失败数据取值的字段名 */
      copyKey?: string;
      onConfirm: BatchResultTrueConfirmFunc<DataType>;
    }
    | {
      /** 返回值是否是批量格式 */
      batchResult: false;
      tableId?: undefined;
      /** 复制失败数据取值的字段名 */
      copyKey?: string;
      onConfirm: BatchResultFalseConfirmFunc<DataType>;
    }
  );

/** 额外批量操作 所需参数 */
export type BatchItemProps<DataType extends CommonRecord> =
  InternalItemProps<DataType> & {
    /** 操作名称 */
    optName: string;
    /** 弹窗标题 */
    title: ReactNode;
    /** 弹窗内容 */
    content: ReactNode;
    /** 提示类型 */
    type?: ModalFuncProps['type'];
  };

type DropdownMenuProps = MenuProps['items'] &
  {
    /** 权限配置 */
    authId?: AuthId;
  }[];
