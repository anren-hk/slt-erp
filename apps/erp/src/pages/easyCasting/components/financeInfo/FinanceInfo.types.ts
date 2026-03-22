import type { FinanceEasyInvestInfoDTO } from '@slt/services';
import type { ActionCode } from '../../data';

export type FinanceInfoProps = {
  creditInfo?: FinanceEasyInvestInfoDTO;
};

export type FinanceInfoRef = {
  setListCode: (code: ActionCode) => void;
};
