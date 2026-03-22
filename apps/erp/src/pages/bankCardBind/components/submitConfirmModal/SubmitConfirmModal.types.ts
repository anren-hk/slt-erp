import type { FormInstance } from '@slt/base-ui';
import type { BankCardBindFormValues } from '../../BankCardBind.types';

export type SubmitConfirmModalProps = {
  pageForm: FormInstance<BankCardBindFormValues>;
  onSubmitConfirm: () => void;
};

export type SubmitConfirmModalRef = {
  showModal: () => void;
  onCancel: () => void;
};
