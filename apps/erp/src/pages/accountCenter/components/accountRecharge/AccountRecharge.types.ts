export type AccountRechargeProps = {
  /** 处理没有设置密码时的操作*/
  onVerificationBeforeOperate?: (params?: {
    realName?: boolean;
    password?: boolean;
  }) => boolean;
};

/** 操作流程 */
export interface IProcessList {
  /** 一级操作标题 */
  title: string;
  /** 是否可以复制 */
  copy: boolean;
  /** 内容 */
  content: {
    /** 左侧key */
    label: string;
    /** 右侧value */
    value: string;
    /** 是否可以复制 */
    copy: boolean;
  }[];
}

/** 复制的文案 */
export type ICopyText = (string | number)[];
