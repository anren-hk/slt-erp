import type { LoginType } from '../../constants';

export type FindPwdFormProps = {
  loginType: LoginType;
  onBackLogin: () => void;
};

export type FindPwdFormValues = {
  mobile?: string;
  code?: string;
  newPassword?: string;
  confirmNewPassword?: string;
};
