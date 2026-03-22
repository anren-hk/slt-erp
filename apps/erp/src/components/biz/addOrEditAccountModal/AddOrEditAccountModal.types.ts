import type { IOption } from '@slt/base-ui';
import type {
  FinanceSettleAccountDTO,
  FinanceSettleOptionDTO,
} from '@slt/services';

export type AddOrEditAccountModalProps = {
  trigger: (onClick: () => void) => React.ReactNode;
  type: 'add' | 'edit' | 'copy';
  accountTypeOptions?: FinanceSettleOptionDTO[];
  record?: FinanceSettleAccountDTO;
  reload?: () => void;
};

export type AddOrEditAccountFormValues = {
  /** 账户编码 */
  settleAccountNo: string;
  /** 账户名称 */
  settleAccountName: string;
  /** 账户类型 */
  settleAccountType: string;
  /** 结算方式 */
  settleTypeConfig?: IOption;
  /** 银行账户 */
  bankNo?: string;
  /** 开户名 */
  bankAccountName?: string;
  /** 开户行 */
  bankName?: string;
};
