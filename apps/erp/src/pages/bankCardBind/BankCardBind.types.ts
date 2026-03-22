import type { IOption } from '@slt/base-ui';
import type { FundBankSelectDTO } from '@slt/services';

export type BankCardBindFormValues = {
  /** 开户银行 */
  mainBank: IOption;
  /** 企业名称 */
  enterpriseName?: string;
  /** 银行账户 */
  bankAccountNo: string;
  /** 开户行所在省 */
  province: FundBankSelectDTO;
  /** 开户行所在市 */
  city: FundBankSelectDTO;
  /** 开户银行 */
  subBank: FundBankSelectDTO;
};
