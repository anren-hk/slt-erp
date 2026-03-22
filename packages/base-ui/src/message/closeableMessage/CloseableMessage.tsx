import { CloseOutlined } from '@ant-design/icons';
import { Button, message as antdMessage } from 'antd';
import type {
  MessageInstance,
  MessageType,
  TypeOpen,
} from 'antd/es/message/interface';
import { clsx } from 'clsx';
import { cloneDeep } from 'lodash-es';
import { isValidElement } from 'react';
import useStyles from './CloseableMessage.style';
import './CloseableMessage.style.less';
import type {
  ContentType,
  NewArgsProps,
  NewJointContent,
  NewMessageInstance,
} from './CloseableMessage.types';

/**
 * @name 带关闭图标的message内容
 */
const MessageContent = (
  props: {
    content: ContentType;
    msgKey: string | number;
    target?: MessageInstance;
  } & Pick<NewArgsProps, 'actionButtonText' | 'onClickActionButton'>,
) => {
  const { content, msgKey, target, actionButtonText, onClickActionButton } =
    props;

  const { styles } = useStyles();

  const handleClose = () => {
    if (target) {
      // 传入target说明message是通过useMessage创建的
      target?.destroy(msgKey);
    } else {
      antdMessage.destroy(msgKey);
    }
  };

  return (
    <span className={styles.message_wrap}>
      <span className={styles.message_content}>{content}</span>
      {actionButtonText ? (
        <span
          onClick={(e) => {
            // 避免点击操作按钮时触发上层传入的message的onClick事件
            e.stopPropagation();
          }}
        >
          <Button
            type="link"
            size="small"
            className="h-[22px] px-xs py-0"
            onClick={onClickActionButton}
          >
            {actionButtonText}
          </Button>
        </span>
      ) : null}
      <span
        className={styles.message_close_icon}
        onClick={(e) => {
          // 避免点击关闭图标时触发上层传入的message的onClick事件
          e.stopPropagation();
          handleClose();
        }}
      >
        <CloseOutlined />
      </span>
    </span>
  );
};

/**
 * @name 处理可关闭的message配置内容
 */
const getCloseableMsgConfig = (
  config: NewJointContent,
  target?: MessageInstance,
) => {
  /** 判断传入的config是否为元素节点 */
  const configIsContent =
    typeof config !== 'object' || isValidElement<any>(config);
  /** 当前时间戳 */
  const customKey = new Date().valueOf();
  let content: ContentType; // message展示内容
  let key: string | number = customKey; // message唯一标识key

  if (configIsContent) {
    // 传入的config内容即为message展示内容
    content = config;
  } else {
    // 传入的config内容为message的配置对象
    content = config?.content || '';
    key = config?.key ?? customKey;
  }

  return {
    ...(configIsContent ? {} : config),
    key,
    className: clsx(
      'closeable_message',
      configIsContent ? '' : config?.className,
    ),
    content: (
      <MessageContent
        msgKey={key}
        content={content}
        target={target}
        actionButtonText={
          configIsContent ? undefined : config?.actionButtonText
        }
        onClickActionButton={
          configIsContent ? undefined : config?.onClickActionButton
        }
      />
    ),
  };
};

/**
 * 拦截函数修改传入提示内容
 * @param func 函数
 * @param messageApi useMessage实例
 */
const wrapProxy = (
  func: TypeOpen | ((args: NewArgsProps) => MessageType),
  messageApi: MessageInstance,
) => {
  const proxyInstance = new Proxy(func, {
    apply: function (target, thisArg, args) {
      const newArgs = cloneDeep(args);
      if (args.length > 0) {
        const msg = args[0];
        const content = msg ? getCloseableMsgConfig(msg, messageApi) : '';
        newArgs[0] = content;
      }

      const result = Reflect.apply(target, thisArg, newArgs);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return result;
    },
  });
  return proxyInstance;
};

class CloseableMessage {
  /** Message Methods */
  static success = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    const content = getCloseableMsgConfig(msg);
    return antdMessage.success(content, duration, onClose);
  };

  static error = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    const content = getCloseableMsgConfig(msg);
    return antdMessage.error(content, duration, onClose);
  };

  static info = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    const content = getCloseableMsgConfig(msg);
    return antdMessage.info(content, duration, onClose);
  };

  static warning = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    const content = getCloseableMsgConfig(msg);
    return antdMessage.warning(content, duration, onClose);
  };

  static loading = (
    msg: NewJointContent,
    duration?: number | VoidFunction,
    onClose?: VoidFunction,
  ) => {
    const content = getCloseableMsgConfig(msg);
    return antdMessage.loading(content, duration, onClose);
  };

  /** Base Methods */
  static open = (msg: NewArgsProps) => {
    const content = getCloseableMsgConfig(msg);
    return antdMessage.open(content);
  };

  static destroy = antdMessage.destroy;
  static config = antdMessage.config;

  static useMessage = (): readonly [
    NewMessageInstance,
    React.ReactElement<any, string | React.JSXElementConstructor<any>>,
  ] => {
    const [messageApi, contextHolder] = antdMessage.useMessage();

    messageApi.success = wrapProxy(messageApi.success, messageApi) as TypeOpen;
    messageApi.error = wrapProxy(messageApi.error, messageApi) as TypeOpen;
    messageApi.info = wrapProxy(messageApi.info, messageApi) as TypeOpen;
    messageApi.warning = wrapProxy(messageApi.warning, messageApi) as TypeOpen;
    messageApi.loading = wrapProxy(messageApi.loading, messageApi) as TypeOpen;
    return [messageApi, contextHolder];
  };
}

export { CloseableMessage as closeableMessage };
