import type { CommonRecord } from '@slt/base-utils';
import type { InputProps } from '@slt/base-ui';
import type { ReactNode } from 'react';
import type { BrandVO } from '@slt/services';
import type { BizTableRef } from '../table/types';
export type BrandInfoType = {
  label: string;
  value: string;
} & BrandVO;

export type SelectBrandModalRef = {
  closeModal: () => void;
  openModal: () => void;
};

export enum ActionTypeEnum {
  '设置' = 'set',
  '删除' = 'clear',
}

export interface SelectBrandModalProps {
  /** 已选择的值 */
  selectedValues?: BrandInfoType[];
  title?: string;
  /**
   * 触发节点文案
   * @default 批量设置品牌
   */
  btnText?: ReactNode;
  /**
   * 弹窗保存按钮文案
   * @default 设置品牌
   */
  saveText?: ReactNode;
  /**
   * 已选值回显
   */
  selectedInfos?: BrandInfoType[];
  /**
   * 是否必须勾选
   * @default true
   */
  isRequired?: boolean;
  /**
   * 使用场景
   * @default normal
   */
  scene?: 'batch' | 'normal';

  tableRef?: React.RefObject<BizTableRef<CommonRecord>>;
  /**
   * 操作类型
   * @default set
   */
  action?: ActionTypeEnum;

  disabled?: boolean;
  onOk?: (infos: BrandInfoType[], operation?: ActionTypeEnum) => void;
  /**
   * 选择类型
   * @default radio
   */
  type?: 'radio' | 'checkbox';
  /**
   * 一行展示数量
   * @default 2
   */
  rowNum?: number;
  /** 添加tag输入框的配置 */
  addConfig?: InputProps;
}
