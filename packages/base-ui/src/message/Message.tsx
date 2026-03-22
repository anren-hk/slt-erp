import type { MsgType } from './Message.types';
import type { NewJointContent } from './closeableMessage/CloseableMessage.types';
import { messageComponent } from './messageComponent/MessageComponent';

/**
 * 二次封装message
 * 方便后续居中，同样的提示只显示一个，不显示多个
 */
const runMsgWithType = (
  type: MsgType,
  config: {
    msg: NewJointContent;
    duration?: number | VoidFunction;
    onClose?: VoidFunction;
  },
) => {
  if (type) {
    messageComponent[type](config.msg, config.duration, config.onClose);
  }
};

const msgWarn = (
  msg: NewJointContent,
  duration?: number | VoidFunction,
  onClose?: VoidFunction,
) => {
  runMsgWithType('warning', { msg, duration, onClose });
};

const msgSuccess = (
  msg: NewJointContent,
  duration?: number | VoidFunction,
  onClose?: VoidFunction,
) => {
  runMsgWithType('success', { msg, duration, onClose });
};

const msgInfo = (
  msg: NewJointContent,
  duration?: number | VoidFunction,
  onClose?: VoidFunction,
) => {
  runMsgWithType('info', { msg, duration, onClose });
};

const msgError = (
  msg: NewJointContent,
  duration?: number | VoidFunction,
  onClose?: VoidFunction,
) => {
  runMsgWithType('error', { msg, duration, onClose });
};

const msgLoading = (
  msg: NewJointContent,
  duration?: number | VoidFunction,
  onClose?: VoidFunction,
) => {
  runMsgWithType('loading', { msg, duration, onClose });
};

export { msgError, msgInfo, msgLoading, msgSuccess, msgWarn, runMsgWithType };
