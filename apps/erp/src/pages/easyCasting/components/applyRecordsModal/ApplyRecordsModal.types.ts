import type { FinanceEasyInvestInfoDTO } from '@slt/services';

export type ApplyRecordsModalProps = {
  creditInfo?: FinanceEasyInvestInfoDTO;
};

export type ApplyRecordsModalRef = {
  showModal: () => void;
  onCancel: () => void;
};

export enum ShulianLoanDetailState {
  未申请 = 1,
  审核中 = 2,
  已审核 = 3,
  审核驳回 = 4,
}
