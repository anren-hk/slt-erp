import React, { useCallback, useMemo } from 'react';
import type { SwitchLoginIconProps } from './SwitchLoginIcon.types';
import { LoginType } from '../../constants';

export const useSwitchLoginIcon = (params: SwitchLoginIconProps) => {
  const { loginType, setLoginType } = params;

  const isWrChatLogin = useMemo(
    () => loginType === LoginType.WechatQrCode,
    [loginType],
  );

  const handleSwitch = useCallback(() => {
    setLoginType(isWrChatLogin ? LoginType.AccountPwd : LoginType.WechatQrCode);
  }, [isWrChatLogin, setLoginType]);

  return {
    ...params,
    isWrChatLogin,
    handleSwitch,
  };
};
