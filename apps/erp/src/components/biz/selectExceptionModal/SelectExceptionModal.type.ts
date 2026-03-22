import type { ReactElement } from 'react';
import type { FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

export type OptionKey = string | number;

export type ExceptionListDTO = {
  /** 异常名称 */
  label: string;
  /** 异常id */
  value: string | number;
};

export type SelectExceptionParams = {
  /**异常标签信息 */
  exceptionList: ExceptionListDTO[];
  /** 异常描述 */
  exceptionMessage?: string;
};

export type SelectExceptionModalProps = {
  /**单选、多选
   * @default radio
   */
  selectType?: 'radio' | 'checkbox';
  /**必须选择
   * @default true
   */
  isRequired?: boolean;
  /** 是否展示异常描述(订单转异常时=true)
   * @default false
   */
  showExceptionDes?: boolean;
  /** 默认选中异常id */
  defaultSelectIds?: (string | number)[];
  /** 确定按钮loading */
  confirmLoading?: boolean;
  /** 弹窗title */
  modalTitle?: string;
  form?: FormInstance;
  /**查询异常标签列表额外参数 */
  queryTagParams?: CommonRecord;
  /** 弹窗按钮 */
  trigger: (onClick: () => void) => ReactElement;
  /** 点击确定 */
  onOk?: (params: SelectExceptionParams, close: () => void) => void;
  /**关闭弹窗回调 */
  onCancel?: () => void;
};
