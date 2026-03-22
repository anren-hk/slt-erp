import type { LoginAccountInfoDTO } from '@slt/services';

export type PasswordLoginInfoProps = {
  /** 是否为运营后台 */
  isBackend: boolean;
  userInfo?: LoginAccountInfoDTO;
  onUpdate?: (clear?: boolean) => void;
};

export type PasswordLoginFormValues = {
  name?: string;
  pwd?: string;
  mobile?: string;
  newPwd?: string;
  confirmPwd?: string;
};
