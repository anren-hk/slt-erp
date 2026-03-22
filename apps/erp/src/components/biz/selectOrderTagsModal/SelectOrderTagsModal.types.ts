import type { CommonRecord } from '@slt/base-utils';
import type { ReactElement } from 'react';

export type SelectOrderTagsParams = {
  /** 标签名称 */
  tagNames: string[];
  /** 标签 */
  tagIds: string[];
};

export type SelectOrderTagsModalProps = {
  /**必须选择
   * @default true
   */
  isRequired?: boolean;
  /**弹窗title */
  title?: string;
  /** 是否为订单策略
   * @default false
   */
  isOrderStrategy?: boolean;
  /** 默认选中订单ids */
  defaultIds?: string[];
  /** 确定按钮loading */
  confirmLoading?: boolean;
  /**查询标签列表额外参数 */
  queryTagParams?: CommonRecord;
  /**添加标签按钮文字
   * @default 添加选中标签
   */
  addBtnText?: string;
  /**移除标签按钮文字
   * @default 移除选中标签
   */
  removeBtnText?: string;
  /** 弹窗按钮 */
  trigger: (onClick: () => void) => ReactElement;
  /** 点击移除订单标签 */
  onRemove?: (params: SelectOrderTagsParams, close: () => void) => void;
  /** 点击添加订单标签 */
  onAdd?: (params: SelectOrderTagsParams, close: () => void) => void;
};
