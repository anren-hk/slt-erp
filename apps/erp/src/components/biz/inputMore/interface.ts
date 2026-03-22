import {
  type InputProps,
  type FormInstance,
  type FormItemProps,
  type ModalProps,
  type ModalRef,
} from '@slt/base-ui';

export interface InputMoreProps {
  showConfig?: boolean;
  /** Input组件的属性 */
  inputProps?: InputProps;
  /** Form.Item的属性 */
  value?: string[];
  /** 值变化时的回调 */
  onChange?: (value: string[] | undefined) => boolean;
  /** Modal触发器内容 */
  modalContent?: () => React.ReactNode;
  /** 点击更多按钮的回调 */
  onMoreClick?: () => void;
  /** 回车键的回调 */
  onEnter?: () => void;
}
