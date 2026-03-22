import type { FormInstance } from '@slt/base-ui';
import type { RealNameAuthFormValues } from '../authenticationContent/AuthenticationContent.types';

export type SubmitConfirmModalProps = {
  pageForm: FormInstance<RealNameAuthFormValues>;
  onSubmitConfirm: () => void;
};

export type SubmitConfirmModalRef = {
  showModal: () => void;
  onCancel: () => void;
};
