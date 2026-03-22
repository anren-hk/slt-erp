import type { FormItemProps, InputProps } from '@slt/base-ui';
import type { SmsCodeSceneType } from '@slt/utils';

export type VerifyCodeInputProps = {
  /** 验证码长度
   * @default DEFAULT_CODE_LENGTH
   */
  codeLength?: number;
  /** 手机号 */
  mobileValue?: string;
  /** 手机号表单字段
   * @default mobile
   */
  mobileKey?: string;
  /** 验证码场景
   * @default 注册
   */
  sceneCode?: SmsCodeSceneType;
  /** inputProps */
  inputProps?: InputProps;
  /** formItemProps */
  formItemProps?: FormItemProps;
};
