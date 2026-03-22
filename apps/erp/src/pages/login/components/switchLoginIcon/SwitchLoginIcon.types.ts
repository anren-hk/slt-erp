import type { LoginType } from '../../constants';

export type SwitchLoginIconProps = {
  loginType: LoginType;
  setLoginType: (loginType: LoginType) => void;
};
