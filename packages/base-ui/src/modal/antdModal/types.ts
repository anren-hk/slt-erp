import type {
  AlertProps,
  ModalFuncProps as AntdModalFuncProps,
  ButtonProps,
} from 'antd';
import type { ModalProps as AntdModalProps } from 'antd/es/modal';
import type React from 'react';
import type {
  ForwardRefExoticComponent,
  MouseEvent,
  ReactNode,
  RefAttributes,
} from 'react';

export type OnOk = (cb: () => void, e?: MouseEvent<HTMLElement>) => void;
export type OnCancel = (e?: MouseEvent<HTMLElement>) => void;

export interface ModalProps
  extends Omit<
    AntdModalProps,
    | 'maskClosable'
    | 'width'
    | 'onOk'
    | 'footer'
    | 'okButtonProps'
    | 'cancelButtonProps'
  > {
  /**
   * @description **如果设置了该属性，会覆盖设置的 maskClosable 属性**
   * @description 描述modal的类型。默认是展示(display)类型的modal
   * - 编辑类型 edit 点击蒙层不可以对弹窗进行关闭
   * - 展示类型 view **默认** 点击蒙层、取消、esc都可以进行关闭
   * @default 'view'
   */
  type: 'edit' | 'view';

  /**
   * 标题边框线
   * @default true
   */
  titleBordered?: boolean;

  /**
   * @description 使用定宽控制弹窗宽度
   * - xs: 400px;
   * - s: 520px;
   * - m: 640px;
   * - l: 800px;
   * - xl: 1000px;
   * - fit: 弹窗宽度自适应, 最大宽度为85%屏幕宽度
   * @default s 520px
   */
  size?: ModalSize;

  /**
   * @deprecated 请使用 size 字段来控制弹窗宽度
   */
  width?: string | number;

  /** @name 用于触发弹窗打开的 dom */
  trigger?: ReactNode;
  /**
   * 蒙层位置，默认tabPage
   * - tabPage tab标签页
   * - fullScreen 全屏
   *
   * @default tabPage
   */
  maskArea?: 'tabPage' | 'body';

  /**
   *  弹窗顶部 Alert 相关配置
   */
  alert?: AlertProps;

  /** 弹窗是否固定最大高度 100vh - 180px
   * @default false
   */
  fixedMaxHeight?: boolean;

  /** 弹窗内Table的id
   * @description 传入后作为modalBody的className来标识弹窗，方便列表在计算scrollY时定位到所在的弹窗
   */
  tableId?: string;

  /** 打开弹窗前校验，返回true打开弹窗，false阻止打开 */
  onBeforeTrigger?: () => boolean | Promise<boolean>;
  okButtonProps?: ButtonProps | false;
  cancelButtonProps?: ButtonProps | false;
  onOk?: OnOk;
  /**
   * 自定义footer左侧元素
   * 自定义传入footer后失效
   * @default undefined
   */
  extraFooterNode?: ReactNode;
  footer?:
    | ((
        onCancel?: OnCancel,
        onOk?: (e: React.MouseEvent<HTMLElement>) => void,
      ) => ReactNode | Promise<ReactNode>)
    | false;
}

export interface ModalFuncProps extends Omit<AntdModalFuncProps, 'onOk'> {
  alert?: AlertProps;
  /**
   * 点击确认按钮时的回调函数，返回 Promise 时，确认按钮会自动出现 loading 态
   */
  onOk?: (e?: React.MouseEvent<HTMLElement>) => Promise<any> | void;
}

export type ITypeConfig = Pick<AntdModalProps, 'maskClosable'>;

/** 弹窗宽度类型 */
export type ModalSize = 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl' | 'fit';

// 扩展 Modal 的类型以包含 confirm 方法
export interface ExtendedModalImpl
  extends ForwardRefExoticComponent<ModalProps & RefAttributes<unknown>> {
  confirm: (props: ModalFuncProps) => {
    destroy: () => void;
    update: (configUpdate: any) => void;
  }; // 修改返回类型
  info: (props: ModalFuncProps) => {
    destroy: () => void;
    update: (configUpdate: any) => void;
  };
  success: (props: ModalFuncProps) => {
    destroy: () => void;
    update: (configUpdate: any) => void;
  };
  error: (props: ModalFuncProps) => {
    destroy: () => void;
    update: (configUpdate: any) => void;
  };
  warning: (props: ModalFuncProps) => {
    destroy: () => void;
    update: (configUpdate: any) => void;
  };
  warn: (props: ModalFuncProps) => {
    destroy: () => void;
    update: (configUpdate: any) => void;
  };
  destroyAll: () => void;
  useModal: () => any;
  config: (options: any) => void;
}

export interface ModalRef {
  onOpen: () => void; // 打开 Modal
  onClose: () => void; // 关闭 Modal
}
