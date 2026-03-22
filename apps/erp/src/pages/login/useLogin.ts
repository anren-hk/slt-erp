import { useCallback, useEffect, useMemo, useState } from 'react';
import { LoginPageOperate, LoginType } from './constants';
import { net } from '@slt/net';
import { logRecordLogin } from '@slt/services';
import { OperateTerminalType, SystemLogType } from '@slt/utils';
export const useLogin = () => {
  const [loginType, setLoginType] = useState<LoginType>(LoginType.AccountPwd);
  const [currentOperate, setCurrentOperate] = useState(LoginPageOperate.Login);

  const { search } = window.location;
  const searchParams = Object.fromEntries(new URLSearchParams(search ?? ''));
  const { redirectUrl, inviteCode, isScan, code, state } = searchParams;

  const showInviteAlert = useMemo(() => !!inviteCode, [inviteCode]);

  /** 登录记录日志 */
  const handleLoginLog = useCallback(() => {
    const params = {
      logType: SystemLogType.ERP,
      operateTerminal: OperateTerminalType.PC,
    };
    void net.fetch(logRecordLogin(params));
  }, []);

  const handleLoginSuccess = useCallback(() => {
    handleLoginLog();
    window.location.href = redirectUrl || '/index';
  }, [redirectUrl, handleLoginLog]);

  useEffect(() => {
    if (sessionStorage.getItem('loginScan')) {
      // 微信扫码后重定向回到登录页
      setCurrentOperate(LoginPageOperate.Login);
      setLoginType(LoginType.WechatQrCode);
    }
  }, [isScan, code, state]);

  return {
    loginType,
    currentOperate,
    showInviteAlert,
    setCurrentOperate,
    setLoginType,
    handleLoginSuccess,
  };
};
