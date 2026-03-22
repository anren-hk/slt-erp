import type { ModalProps } from '@slt/base-ui';

export type FinanceOperateResultModalRef = {
  showModal: (value?: boolean) => void;
  onCancel: () => void;
};

export type FinanceOperateResultModalProps = {
  /** 操作结果弹窗title */
  title: string;
  /** 一级提示文案 */
  firstTips?: {
    /** 成功提示文案 */
    success?: string;
    /** 失败提示文案 */
    fail?: string;
  };
  /** 二级提示文案 */
  subTips?: {
    /** 成功提示文案 */
    success?: string;
    /** 失败提示文案 */
    fail?: string;
  };
  /** 额外展示内容 */
  extraNode?: React.ReactNode;
  /** 弹窗关闭按钮文案
   * @default 关闭
   */
  closeBtnText?: string;
  /** 弹窗size
   * @default xs
   */
  size?: ModalProps['size'];
  /** 关闭弹窗的回调 */
  onClose?: () => void;
};
