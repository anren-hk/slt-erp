import type { FormInstance, FormProps as AntdFormProps } from 'antd/es/form';
import type { InternalNamePath, NamePath } from 'antd/es/form/interface';

export interface ValidateOptions {
  /**
   * Validate only and not trigger UI and Field status update
   */
  validateOnly?: boolean;
}
export type NewFormInstance<T> = Omit<FormInstance<T>, 'validateFields'> & {
  /**
   * @description 当需要使用 form.validateFields() 验证且滚动到第一个错误位置的时候，请使用 form.validateFieldsAndScrollToFirstError()
   */
  validateFields: ValidateFields<T>;
  /**
   * 滚动到第一个错误处
   * @deprecated 并不一定能准确的滚动到错误的位置，可以考虑使用 validateFieldsAndScrollToFirstError 或者 form.submit()的方式
   */
  scrollToFirstError: () => void;
  /**
   * @description 触发表单验证并且滚动到第一个错误字段位置。与 form.validateFields() 用法一样
   */
  validateFieldsAndScrollToFirstError: ValidateFields<T>;
};

export declare type ValidateFields<Values = any> = {
  (opt?: ValidateOptions): Promise<Values>;
  (nameList?: NamePath[], opt?: ValidateOptions): Promise<Values>;
};

export type ValidateErrorEntity<Values = any> = {
  values: Values;
  errorFields: {
    name: InternalNamePath;
    errors: string[];
  }[];
  outOfDate: boolean;
};

export type JudgementUnsavedWarning =
  | {
      /**
       * - 是否开启未保存警告
       * @description 默认值为 true
       */
      enableUnsavedWarning?: true;
      /**
       * - 表单唯一标识
       * @description 用于表单做关闭校验
       */
      id: number | string;
    }
  | {
      /**
       * - 是否开启未保存警告
       * @description 默认值为 true
       */
      enableUnsavedWarning: false;
      /**
       * - 表单唯一标识
       * @description 用于表单做关闭校验
       */
      id?: number | string;
    };

export type BaseFormProps<Values = any> = JSX.IntrinsicAttributes &
  AntdFormProps<Values> &
  JudgementUnsavedWarning & {
    children?: React.ReactNode;
    ref?: React.Ref<FormInstance> | undefined;
    /**
     * - 需配合onFinish方法使用
     * - 适用于table页面回车快捷键查询
     * @name 回车键触发表单提交
     * @default false
     */
    enterSubmit?: boolean;
    /**
     * - form 操作必须自动聚焦。若不需要，可传入false
     * - 由于`autoFocusField`会导致代码去递归所有的form下的节点,所以若场景不需要自动聚焦的话就传`false`或者传一个具体的`NamePath`也可以避免递归
     * @description form实例中需要自动聚焦的 Form.Item 的 name
     * @default true
     */
    autoFocusField?: NamePath | boolean;
    /**
     * - 是否开启浏览器自动填充表单，提示建议信息功能
     * @description 默认值为 off, 可防止浏览器自动填充表单，如需开启，传入'on'
     * @see 交互，全局整理autocomplete，避免不合理的使用 https://www.yuntim.com/t/6dbrnn3ej7gb.htm
     */
    autoComplete?: string;
    /**
     * - 需初始化数据时，展示 loading 效果
     * @description 默认值为 false
     */
    loading?: boolean;
    /**
     * - 设置 label 宽度，防止溢出换行
     * @description 默认值为 120
     */
    labelWidth?: number | 'auto';
    /** Form.Item的marginBottom大小
     * @default 'default'
     * @description 值为'small'时，marginBottom为16
     */
    mbSize?: 'default' | 'small';
  };

export type FormProps<Values = any> = BaseFormProps<Values>;
