import type { GetProps, Input } from '@slt/base-ui';
import type { ReactNode } from 'react';

type OTPProps = GetProps<typeof Input.Otp>;

export type PayPasswordInputProps = {
  /**
   * 是否展示查看密码图标
   * @default true
   */
  showEye?: boolean;
  /** 额外展示内容 */
  extra?: ReactNode;
  /** 输入框个数
   * @default 6
   */
  length?: number;
  /** 密码输入框组件props */
  otpInputProps?: Omit<OTPProps, 'onChange' | 'length' | 'size'>;
  /** 单个输入框的宽高
   * @description 注意Otp只能设置外部的总宽度，单个输入框的宽度平分；这里通过size*输入框个数+间距计算得到总宽度
   * @default 50
   */
  size?: number;
  /** 值 */
  value?: string;
  /** 当密码选择框更改时 */
  onChange?: (value: string) => void;
};
