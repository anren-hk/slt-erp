import type {
  FinanceEasyInvestInfoDTO,
  FinanceEasyInvestRateDTO,
} from '@slt/services';
import type { ActionCode } from '../../data';

export type FinanceRateDTO = FinanceEasyInvestRateDTO & {
  interestRateValue?: number;
};

export type FinanceInterestMap = {
  /** 总利息 */
  total?: string;
  /** 日利息 */
  daily?: string;
};

export type LoanPopUpModalProps = {
  creditInfo?: FinanceEasyInvestInfoDTO;
  onShowFinanceInfoMask: (code: ActionCode) => void;
};

export type LoanPopUpModalRef = {
  showModal: () => void;
  onCancel: () => void;
};

export type LoanPopUpFormValues = {
  amount?: number;
  checked?: boolean;
};

export const defaultMaxAmount = 100000;

export const debounceTime = 500;

export const defaultMinAmount = 100;
