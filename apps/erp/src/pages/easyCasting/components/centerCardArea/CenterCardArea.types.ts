import type { FinanceEasyInvestInfoDTO } from '@slt/services';
import type { ActionCode } from '../../data';

export type CenterCardAreaProps = {
  creditInfo?: FinanceEasyInvestInfoDTO;
  onShowCoverPageModal: (code: ActionCode) => void;
};
