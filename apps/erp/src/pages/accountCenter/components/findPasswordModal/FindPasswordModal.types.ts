import type { FinanceModalCommonRef } from '../../types';

export type FindPasswordModalRef = Pick<FinanceModalCommonRef, 'onShow'>;
export type FindPasswordModalProps = {
  /** 手机号 */
  mobile?: string;
  /** 处理没有设置密码时的操作*/
  onVerificationBeforeOperate?: (params?: {
    realName?: boolean;
    password?: boolean;
  }) => boolean;
  /** 处理成功后的回调 */
  onSuccess?: () => void;
};

export type RealNameVerifyFormValues = {
  /** 验证码 */
  validCode: string;
  /** 实名名称 */
  realName: string;
  /** 证件号码 */
  cardNo: string;
};

export type SetPayPasswordFormValues = {
  /** 新密码 */
  newPwd: string;
  /** 校验密码 */
  checkPwd: string;
};
