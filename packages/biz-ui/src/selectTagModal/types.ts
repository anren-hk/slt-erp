import type { CommonRecord } from '@slt/base-utils';
import type { BasicTagType } from '@slt/services';
import type { InputProps } from '@slt/base-ui';
import type { ReactNode } from 'react';

export interface BaseTagDTO {
  label: string;
  /** 对应后端返回的id */
  value: string;
  /** 是否选中 */
  checked?: boolean;
  tagType: number;
  id: string;
  tagName: string;
  enable: boolean;
  tenantId?: string;
  createUserId?: string;
  createUserName?: string;
  modifiedUserId?: string;
  modifiedUserName?: string;
  gmtCreate?: string;
  gmtModified?: string;
}

export enum OperationType {
  Add = 'add',
  CheckChange = 'checkChange',
  Delete = 'delete',
}

export type SelectTagModalRef = {
  closeModal: () => void;
  openModal: () => void;
};

export interface SelectTagModalProps {
  title?: string;
  /**
   * 触发节点文案
   * @default 批量设置标签
   */
  btnText?: ReactNode;
  /**
   * 弹窗保存按钮文案
   * @default 设置标签
   */
  saveText?: ReactNode;
  /**
   * 已选标签回显
   */
  selectedTags?: BaseTagDTO[];
  /**
   * 是否必须勾选
   * @default true
   */
  isRequired?: boolean;
  /**
   * 1-官方标签 2-供应商标签 3-客户标签
   */
  tagType: BasicTagType;
  /**
   * 商户类型
   */
  useCase?: SelectTagModalUseCase;
  /**
   * 使用场景
   * @default normal
   */
  scene?: 'batch' | 'normal';
  tableRef?: React.RefObject<CommonRecord>;
  /**
   * 操作类型
   * @default set
   */
  action?: 'set' | 'clear';

  disabled?: boolean;
  onOk?: (tags: BaseTagDTO[], operation: 'set' | 'clear') => void;
  /**
   * tag选择类型
   * @default checkbox
   */
  type?: 'radio' | 'checkbox';
  /**
   * 一行展示tag数量
   * @default 3
   */
  rowTagNum?: number;
  /** 添加tag输入框的配置 */
  addTagConfig?: InputProps;
}

export enum SelectTagModalUseCase {
  '供应商' = '1',
  '客户' = '2',
  '租户' = '3',
}
