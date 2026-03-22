import type { ConfigFormProps, FormItemConfigDTO } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { type ReqFunc } from '@slt/net-query';
export type TextItemEditProps = {
  /****单个表单配置 */
  configForm?: FormItemConfigDTO;
  /**是否支持labelInValue
   * @default false
   **/
  labelInValue?: boolean;
  /***
   * 默认值
   * @default ''
   */
  value?: number | string | IOption;
  /***
   * 是否可编辑
   * @default false
   */
  copyable?: boolean;
  /***
   * 手动回调
   * @description 提交回调,如果在表单里面只需要传递updateField需要更新的字段，需要手动处理则传递onOk
   */
  /**是否显示消息提示
   * @default true
   */
  needMsgTip?: boolean;
  onOk?: (values: string | CommonRecord) => void;
  /***
   * 自动更新表单项
   * @description 如果传递了updateField，则自动更新表单项
   */
  updateField?: string;
  /***
   * 是否可编辑
   * @default true
   */
  isEditAble?: boolean;
  /***
   * 传递的额外参数
   * @default {}
   */
  extraParams?: Record<string, unknown>;
  /***
   * 确认调用的请求
   */
  request?: ReqFunc | null;
  /***
   * 自定义render
   */
  ChildrenRender?: React.ReactNode;
  /***
   * 文本样式
   */
  textClassName?: string;
  /***自定义文本状态渲染 */
  textRender?: React.ReactNode;
  /**自定义保存 */
  customSave?: (values: CommonRecord) => Promise<boolean>;
  /***权限Id */
  authId?: string;
  /**额外信息 */
  extraContent?: string;
  /***是否自动失焦 */
  isAutoBlur?: boolean;
  /**null对应传给后端得值 */
  nilValue?: string | number | null;
} & Omit<ConfigFormProps, 'list'>;

export type IOption = { label: string; value: string | number; key?: string };
