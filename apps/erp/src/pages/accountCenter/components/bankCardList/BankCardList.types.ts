import type { PayMemberBankCardDTO } from '@slt/services';

export type BankCardListProps = {
  /**  */
  enterpriseName?: string;
  /** 账户银行卡数据 */
  list: PayMemberBankCardDTO[];
  /** 银行卡解绑的回调 */
  onUnbind?: () => void;
  /** 添加银行卡前的校验 */
  onVerificationBeforeOperate?: (params?: {
    realName?: boolean;
    password?: boolean;
  }) => boolean;
};

export enum BankCardTypeEnum {
  对公账户 = 1,
  企业账户 = 2,
  信用卡 = 3,
}
