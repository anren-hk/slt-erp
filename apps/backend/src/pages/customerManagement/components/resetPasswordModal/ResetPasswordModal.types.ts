import type { BossCustomerManagePageVO } from '@slt/services';

export type ResetPasswordModalProps = {
  record: BossCustomerManagePageVO;
  reload?: () => void;
};

export type ResetPasswordFormValues = {
  mobile: string;
  smsCode: string;
  newPwd?: string;
  confirmPwd?: string;
};
