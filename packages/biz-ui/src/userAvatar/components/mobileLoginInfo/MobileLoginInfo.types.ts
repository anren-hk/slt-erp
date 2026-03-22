import type { LoginAccountInfoDTO } from '@slt/services';

export type MobileLoginInfoProps = {
  userInfo?: LoginAccountInfoDTO;
  onUpdate?: (clear?: boolean) => void;
};

export type MobileLoginFormValues = {
  originalMobile?: string;
  newMobile?: string;
  smsCode?: string;
  oldSmsCode?: string;
};
