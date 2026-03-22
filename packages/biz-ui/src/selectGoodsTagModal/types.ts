import type { BasicTagType } from '@slt/services';
import type { ReactNode } from 'react';

export interface BaseGoodsTagDTO {
  tagType: BasicTagType;
  value: string;
  label: string;
}

export type SelectGoodsTagModalRef = {
  open: () => void;
  close: () => void;
};

export type BatchOperationType = 'add' | 'remove';

export interface SelectGoodsTagModalProps {
  /**
   * 使用场景
   * @default normal
   */
  scene?: 'batch' | 'normal';
  /**
   * 弹窗标题文案
   * @default 请选择商品标签
   */
  title?: ReactNode;
  /**
   * 是否必须勾选
   * @default true
   */
  isRequired?: boolean;
  /**
   * 触发节点
   */
  trigger?: JSX.Element;
  /**
   * 弹窗确定按钮文案
   * @default 确定
   */
  saveText?: ReactNode;
  /**
   * 已选商品标签回显
   */
  selectedTags?: Pick<BaseGoodsTagDTO, 'value' | 'label'>[];
  /**
   * 一行展示商品标签数量
   * @default 3
   */
  rowTagNum?: number;

  /**
   * 自定义标签是否可操作
   * @default true
   */
  customCanOperable?: boolean;

  /**
   * 打开弹窗前校验，返回true打开弹窗，false阻止打开
   */
  onBeforeTrigger?: () => boolean | Promise<boolean>;
  /**
   * 确定按钮点击回调
   */

  onOk?: (
    tags: BaseGoodsTagDTO[],
    operation?: BatchOperationType,
  ) => boolean | Promise<boolean>;
}
