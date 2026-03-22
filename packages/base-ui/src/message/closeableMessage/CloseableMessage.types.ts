import type { JSXElementConstructor, ReactElement, ReactPortal } from 'react';
import type { ArgsProps, MessageType } from 'antd/es/message/interface';

/** message提示内容类型(不允许传入boolean | null | undefined类型) */
export type ContentType =
  | string
  | number
  | ReactPortal
  | ReactElement<any, string | JSXElementConstructor<any>>;

/** message 操作按钮配置
 * @description 操作按钮text与操作按钮点击事件必须同时传入
 */
export type MessageActionBtnConfig =
  | {
      actionButtonText?: undefined;
      onClickActionButton?: undefined;
    }
  | {
      actionButtonText: string;
      onClickActionButton: () => void;
    };

/** message config配置内容 */
export type NewArgsProps = Omit<ArgsProps, 'content'> &
  MessageActionBtnConfig & {
    /** message提示内容 */
    content: ContentType;
  };
/** message props */
export type NewJointContent = NewArgsProps | ContentType;

export type NewTypeOpen = (
  content: NewJointContent,
  duration?: number | VoidFunction, // Also can use onClose directly
  onClose?: VoidFunction,
) => MessageType;

export type NewMessageInstance = {
  info: NewTypeOpen;
  success: NewTypeOpen;
  error: NewTypeOpen;
  warning: NewTypeOpen;
  loading: NewTypeOpen;
  open(args: ArgsProps): MessageType;
  destroy(key?: React.Key): void;
};
