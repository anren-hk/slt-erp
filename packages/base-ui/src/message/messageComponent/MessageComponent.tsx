import { cloneDeep } from 'lodash-es';
import type {
  ConfigOptions,
  MessageType,
  NoticeType,
  TypeOpen,
} from 'antd/es/message/interface';
import { closeableMessage } from '../closeableMessage/CloseableMessage';
import type {
  NewJointContent,
  NewArgsProps,
  NewMessageInstance,
} from '../closeableMessage/CloseableMessage.types';
import {
  MESSAGE_DEFAULT_DURATION,
  MESSAGE_MAX_DURATION,
  MESSAGE_PER_CHAR_DURATION,
  MSEC_PER_SECOND,
  WAIT_FOR_MESSAGE_CLOSE_DELTA_TIME,
} from './constants';

/**
 * 拦截函数注入根据文字长度计时逻辑
 * @param func 函数
 */
const wrapProxy = (
  func: TypeOpen | ((args: NewArgsProps) => MessageType),
  type: NoticeType,
) => {
  const proxyInstance = new Proxy(func, {
    apply: function (target, thisArg, args) {
      const newArgs = cloneDeep(args);
      let msgContent: string | undefined;
      let msgDuration: number | undefined;
      if (args.length > 0) {
        const title = args[0];
        if (typeof title === 'string') {
          const key = `${title}-${type}`;
          newArgs[0] = {
            content: newArgs[0],
            key,
          };
          newArgs[1] = MessageComponent.calculateDuration(title);

          // if ('destroy' in thisArg) {
          //   thisArg.destroy(key);
          // }
          msgContent = newArgs[0].content;
          msgDuration = newArgs[1];
        }
      }
      if (args.length > 1 && args[1]) {
        // 尝试获取传入的 duration 参数
        newArgs[1] = args[1];
      }
      if (args.length > 2 && args[2] && msgContent) {
        // 尝试获取传入的 onClose 参数
        newArgs[2] = () => {
          delete MessageComponent.cache[msgContent as string];
          args[2]?.();
        };
      }

      if (
        newArgs.length > 0 &&
        msgContent &&
        MessageComponent.checkIfPreviousStillActive({
          msg: msgContent,
          type,
        })
      ) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        return new Promise<boolean>((resolve, reject) => {
          resolve(true);
        });
      }

      const result = Reflect.apply(target, thisArg, newArgs);

      if (newArgs.length > 0 && msgContent && msgDuration) {
        MessageComponent.waitForMessageClose({
          msg: msgContent,
          type,
          duration: msgDuration,
          onClose: newArgs[2],
        });
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return result;
    },
  });
  return proxyInstance;
};

type EnhancedNoticeType = NoticeType | 'open';

/**
 * 带有自动计算展示时长的全局提示组件
 * @author chenfeng
 * @date 2023/08/08
 * @description 全局消息提示-根据消息内容自动计算展示时长，默认 3s，最短 3s，最长 8s
 * @example
 * 注意点：要显示的内容必须为字符串才能让自动计算时长逻辑生效
 *
 * 1.使用静态方法
 * ```typescript
 * message.success('这是一条成功提示信息');
 * message.error('这是一条失败提示信息');
 * message.info('这是一条提示信息');
 * message.warning('这是一条警告提示信息');
 * message.loading('这是一条加载提示信息');
 * ```
 *
 * 2.使用 hooks
 * ```typescript
 * const [messageApi, contextHolder] = message.useMessage();
 *
 * messageApi.success('这是一条成功提示信息');
 * messageApi.error('这是一条失败提示信息');
 * messageApi.info('这是一条提示信息');
 * messageApi.warning('这是一条警告提示信息');
 * messageApi.loading('这是一条加载提示信息');
 *
 * return (
 *  ...
 *  {contextHolder}
 *  ...
 * );
 * ```
 */
class MessageComponent {
  /**
   * 最短时间
   */
  static minDuration = MESSAGE_DEFAULT_DURATION;
  /**
   * 最长时间
   */
  static maxDuration = MESSAGE_MAX_DURATION;

  static cache: Record<string, EnhancedNoticeType> = {};

  /**
   * 根据给定的文本计算显示所需时长，最短 3s，最长 8s
   * @param msg 文本内容
   * @returns 显示时长
   */
  static calculateDuration = (msg: string): number => {
    let duration = msg.length * MESSAGE_PER_CHAR_DURATION;
    if (duration < MessageComponent.minDuration) {
      duration = MessageComponent.minDuration;
    }
    if (duration > MessageComponent.maxDuration) {
      duration = MessageComponent.maxDuration;
    }

    return duration;
  };

  static prepare = (param: {
    type: NoticeType;
    msg: NewJointContent;
    duration?: number | VoidFunction;
  }) => {
    const { type, msg, duration } = param;
    const key = `${msg}-${type}`;
    const msgIsString = typeof msg === 'string';
    if (msgIsString) {
      closeableMessage.destroy(key);
    }
    return {
      content: msgIsString
        ? {
            content: msg,
            key,
          }
        : msg,
      suitableDuration:
        duration ??
        (msgIsString
          ? MessageComponent.calculateDuration(msg as string)
          : MESSAGE_DEFAULT_DURATION),
    };
  };

  /**
   * 根据 type 和 msg 去更新缓存
   */
  static storeMsgAndTypeInCache = (param: {
    type: EnhancedNoticeType;
    msg: NewJointContent;
  }) => {
    const { msg, type } = param;
    if (typeof msg === 'string' || typeof msg === 'number') {
      MessageComponent.cache[msg as string] = type;
    } else {
      if (typeof msg === 'object' && 'props' in msg) {
        if (typeof msg.props === 'object' && 'children' in msg.props) {
          if (typeof msg.props.children === 'string') {
            MessageComponent.cache[msg.props.children as string] = type;
          }
        }
      }
    }
  };

  /**
   * 根据 type 和 msg 查询缓存中是否存在
   */
  static checkIfPreviousStillActive = (param: {
    type: EnhancedNoticeType;
    msg: NewJointContent;
  }) => {
    const { msg, type } = param;
    if (typeof msg === 'string' || typeof msg === 'number') {
      return MessageComponent.cache[msg as string] === type;
    } else {
      if (typeof msg === 'object' && 'props' in msg) {
        if (typeof msg.props === 'object' && 'children' in msg.props) {
          if (typeof msg.props.children === 'string') {
            return (
              MessageComponent.cache[msg.props.children as string] === type
            );
          } else {
            return false;
          }
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
  };

  /**
   * 根据 msg 和 type 清理缓存
   */
  static clearCacheByMsgAndType = (param: {
    type: EnhancedNoticeType;
    msg: NewJointContent;
  }) => {
    const { msg } = param;
    if (typeof msg === 'string' || typeof msg === 'number') {
      delete MessageComponent.cache[msg as string];
    } else {
      if (typeof msg === 'object' && 'props' in msg) {
        if (typeof msg.props === 'object' && 'children' in msg.props) {
          if (typeof msg.props.children === 'string') {
            delete MessageComponent.cache[msg.props.children as string];
          }
        }
      }
    }
  };

  static waitForMessageClose = (param: {
    msg: NewJointContent;
    duration?: number | VoidFunction;
    onClose?: VoidFunction;
    type: EnhancedNoticeType;
  }) => {
    const { msg, duration, onClose, type } = param;
    MessageComponent.storeMsgAndTypeInCache(param);
    if (typeof duration === 'number') {
      // 设置定时器，在一定时间后清理缓存，因为 Antd MessageComponent 组件的 onClose 回调在短时间内快速连续调用 MessageComponent 组件后不会被触发，所以只能手动通过定时器去清理缓存并 destroy
      setTimeout(
        () => {
          if (MessageComponent.checkIfPreviousStillActive(param)) {
            MessageComponent.clearCacheByMsgAndType(param);
            const key = `${msg}-${type}`;
            const msgIsString = typeof msg === 'string';
            if (msgIsString) {
              closeableMessage.destroy(key);
            }

            onClose?.();
          }
        },
        duration * MSEC_PER_SECOND + WAIT_FOR_MESSAGE_CLOSE_DELTA_TIME,
      );
    }
  };

  /** MessageComponent Methods */
  static success = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ): MessageType => {
    if (
      MessageComponent.checkIfPreviousStillActive({
        msg,
        type: 'success',
      })
    ) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      return new Promise<boolean>((resolve, reject) => {
        resolve(true);
      });
    }

    const { content, suitableDuration } = MessageComponent.prepare({
      type: 'success',
      msg,
      duration,
    });

    const result = closeableMessage.success(content, suitableDuration, () => {
      if (
        MessageComponent.checkIfPreviousStillActive({
          msg,
          type: 'success',
        })
      ) {
        MessageComponent.clearCacheByMsgAndType({
          msg,
          type: 'success',
        });
      }

      onClose?.();
    });

    MessageComponent.waitForMessageClose({
      msg,
      type: 'success',
      duration: suitableDuration,
      onClose,
    });

    return result;
  };

  static error = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    if (
      MessageComponent.checkIfPreviousStillActive({
        msg,
        type: 'error',
      })
    ) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      return new Promise<boolean>((resolve, reject) => {
        resolve(true);
      });
    }

    const { content, suitableDuration } = MessageComponent.prepare({
      type: 'error',
      msg,
      duration,
    });

    const result = closeableMessage.error(content, suitableDuration, () => {
      if (
        MessageComponent.checkIfPreviousStillActive({
          msg,
          type: 'error',
        })
      ) {
        MessageComponent.clearCacheByMsgAndType({
          msg,
          type: 'error',
        });
      }

      onClose?.();
    });

    MessageComponent.waitForMessageClose({
      msg,
      type: 'error',
      duration: suitableDuration,
      onClose,
    });

    return result;
  };

  static info = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    if (
      MessageComponent.checkIfPreviousStillActive({
        msg,
        type: 'info',
      })
    ) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      return new Promise<boolean>((resolve, reject) => {
        resolve(true);
      });
    }

    const { content, suitableDuration } = MessageComponent.prepare({
      type: 'info',
      msg,
      duration,
    });

    const result = closeableMessage.info(content, suitableDuration, () => {
      if (
        MessageComponent.checkIfPreviousStillActive({
          msg,
          type: 'info',
        })
      ) {
        MessageComponent.clearCacheByMsgAndType({
          msg,
          type: 'info',
        });
      }

      onClose?.();
    });

    MessageComponent.waitForMessageClose({
      msg,
      type: 'info',
      duration: suitableDuration,
      onClose,
    });

    return result;
  };

  static warning = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    if (
      MessageComponent.checkIfPreviousStillActive({
        msg,
        type: 'warning',
      })
    ) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      return new Promise<boolean>((resolve, reject) => {
        resolve(true);
      });
    }

    const { content, suitableDuration } = MessageComponent.prepare({
      type: 'warning',
      msg,
      duration,
    });

    const result = closeableMessage.warning(content, suitableDuration, () => {
      if (
        MessageComponent.checkIfPreviousStillActive({
          msg,
          type: 'warning',
        })
      ) {
        MessageComponent.clearCacheByMsgAndType({
          msg,
          type: 'warning',
        });
      }

      onClose?.();
    });

    MessageComponent.waitForMessageClose({
      msg,
      type: 'warning',
      duration: suitableDuration,
      onClose,
    });

    return result;
  };

  static loading = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    if (
      MessageComponent.checkIfPreviousStillActive({
        msg,
        type: 'loading',
      })
    ) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      return new Promise<boolean>((resolve, reject) => {
        resolve(true);
      });
    }

    const { content, suitableDuration } = MessageComponent.prepare({
      type: 'loading',
      msg,
      duration,
    });

    const result = closeableMessage.loading(content, suitableDuration, () => {
      if (
        MessageComponent.checkIfPreviousStillActive({
          msg,
          type: 'loading',
        })
      ) {
        MessageComponent.clearCacheByMsgAndType({
          msg,
          type: 'loading',
        });
      }

      onClose?.();
    });

    MessageComponent.waitForMessageClose({
      msg,
      type: 'loading',
      duration: suitableDuration,
      onClose,
    });

    return result;
  };

  /** Base Methods */
  static open = (config: NewArgsProps) => {
    if (typeof config.content === 'string') {
      if (
        MessageComponent.checkIfPreviousStillActive({
          msg: config.content,
          type: 'open',
        })
      ) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        return new Promise<boolean>((resolve, reject) => {
          resolve(true);
        });
      }

      const key = `${config.content}-open`;
      closeableMessage.destroy(key);
      const duration =
        config.duration ?? MessageComponent.calculateDuration(config.content);
      const result = closeableMessage.open({
        ...config,
        duration,
        key: config.key ?? key,
        onClose: () => {
          if (
            MessageComponent.checkIfPreviousStillActive({
              msg: config.content,
              type: 'open',
            })
          ) {
            MessageComponent.clearCacheByMsgAndType({
              msg: config.content,
              type: 'open',
            });
          }

          config.onClose?.();
        },
      });

      MessageComponent.waitForMessageClose({
        msg: config.content,
        type: 'open',
        duration,
        onClose: config.onClose,
      });

      return result;
    } else {
      return closeableMessage.open(config);
    }
  };

  static destroy = (key?: React.Key) => {
    closeableMessage.destroy(key);
  };

  static config = (config: ConfigOptions) => {
    closeableMessage.config(config);
  };

  static useMessage = (): readonly [
    NewMessageInstance,
    React.ReactElement<any, string | React.JSXElementConstructor<any>>,
  ] => {
    const [messageApi, contextHolder] = closeableMessage.useMessage();
    messageApi.success = wrapProxy(messageApi.success, 'success') as TypeOpen;
    messageApi.error = wrapProxy(messageApi.error, 'error') as TypeOpen;
    messageApi.info = wrapProxy(messageApi.info, 'info') as TypeOpen;
    messageApi.warning = wrapProxy(messageApi.warning, 'warning') as TypeOpen;
    messageApi.loading = wrapProxy(messageApi.loading, 'warning') as TypeOpen;
    return [messageApi, contextHolder];
  };
}

export { MessageComponent as messageComponent };
