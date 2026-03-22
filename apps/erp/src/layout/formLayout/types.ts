import type { Form, PartitionProps } from '@slt/base-ui';

export type FormItemOptions = {
  /** 该字段会同时作为Partition的id属性 */
  key: string;
  href: string;
  title: string;
  itemElement: JSX.Element;
  partitionProps?: Partial<PartitionProps>;
};

export type FormLayoutProps = {
  /** 查看状态只会展示关闭按钮 */
  isView?: boolean;
  rightTopSlot?: JSX.Element | null;
  formItemList: FormItemOptions[];
  formProps: Parameters<typeof Form>[0];
  /** 自定义底部按钮 */
  customFooter?: JSX.Element;
  /** 取消按钮点击事件，默认关闭当前tab */
  onCancel?: () => void | Promise<void>;
  /** 保存按钮点击事件，默认调用form.submit */
  onSave?: () => void | Promise<void>;
  showCancelBtn?: boolean;
  showSaveBtn?: boolean;
  customSaveText?: string;
};
