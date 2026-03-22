import type { ReactElement } from 'react';
import type { WithdrawCalledPageCode } from './data';
import type {
  FundPayWithdrawApplyInfoDTO,
  FundPayWithdrawRuleDTO,
} from '@slt/services';

export type WithdrawModalProps = {
  /** 提现按钮 */
  children: ReactElement;
  /** 提现弹窗调用页面
   * @default 'accountCenter'
   */
  pageCode?: WithdrawCalledPageCode;
  /** 企业账户名称(跳转银行卡绑定页回显) */
  enterpriseName?: string;
  /** 无服务费
   * @default false
   */
  freeCharge?: boolean;
  /** 处理没有设置密码时的操作*/
  onVerificationBeforeOperate?: (params?: {
    realName?: boolean;
    password?: boolean;
  }) => boolean;
  /** 处理刷新余额 */
  onReloadBalance?: () => void;
  /** 处理提现规则 */
  onUpdateWithdrawRule?: (
    info: FundPayWithdrawRuleDTO,
  ) => FundPayWithdrawRuleDTO;
  /** 提现校验支付密码时忘记密码 */
  onValidateForgetPassword?: () => void;
  /** 获取提现信息 */
  onQueryWithdrawInfo: () => Promise<FundPayWithdrawApplyInfoDTO | undefined>;
};

export type WithdrawFormValues = {
  /** 提现银行帐户 */
  memberBankCardId?: string;
  /** 提现金额 */
  amount?: string;
  /** 到账时间 */
  arrivalTime?: string;
};
