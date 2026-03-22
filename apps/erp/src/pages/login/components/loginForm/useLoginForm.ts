import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { CheckboxChangeEvent } from '@slt/base-ui';
import { Form } from '@slt/base-ui';
import {
  decryptLoginPwd,
  encryptLoginPwd,
  onRememberMeLoginOverdue,
} from '@slt/utils';
import type { LoginFormProps, LoginFormValues } from './LoginForm.types';
import { LoginPageOperate, LoginType } from '../../constants';
import type { AnonLoginParams, LoginStorageDTO } from '@slt/services';
import { anonLogin } from '@slt/services';
import type { UnfreezingPwdModalRef } from '../unfreezingPwdModal/UnfreezingPwdModal.types';
import { parseJSON } from '@slt/base-utils';
import { useNavigateRoute } from '@/hooks/useNavigateRoute';

export const useLoginForm = (params: LoginFormProps) => {
  const { loginType, setLoginType, setCurrentOperate, onLoginSuccess } = params;
  const { navigateRoute } = useNavigateRoute();
  const unfreezingPwdModalRef = useRef<UnfreezingPwdModalRef>(null);

  const [form] = Form.useForm<LoginFormValues>();
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = useCallback(
    async (params: AnonLoginParams) => {
      const newParams = {
        ...params,
        rememberMe: !!rememberMe + '',
      };
      setLoading(true);
      const res = await anonLogin(newParams).finally(() => {
        setLoading(false);
      });

      const { success, code } = res;
      if (success) {
        onLoginSuccess();
        if (rememberMe) {
          localStorage.setItem(
            'erp_login_info',
            JSON.stringify({ ...newParams, _t: new Date().getTime() }),
          );
        } else {
          localStorage.removeItem('erp_login_info');
        }
      } else if (code === 2001) {
        // 密码输入错误5次
        unfreezingPwdModalRef?.current?.setOpen(true);
      }
    },
    [rememberMe, onLoginSuccess],
  );

  const handleVerifyCodeLogin = useCallback(
    (values: LoginFormValues) => {
      const { mobile, smsCode } = values;
      if (!mobile || !smsCode) {
        return;
      }

      handleLogin({
        mobile,
        smsCode,
        loginMethod: LoginType.VerifyCode,
      });
    },
    [handleLogin],
  );

  const handleAccountPwdLogin = useCallback(
    (values: LoginFormValues) => {
      const { loginName, pwd } = values;
      if (!loginName || !pwd) {
        return;
      }

      handleLogin({
        loginName: loginName.trim(),
        encryptPassword: encryptLoginPwd(pwd),
        loginMethod: LoginType.AccountPwd,
      });
    },
    [handleLogin],
  );

  const onFinish = useCallback(
    (values: LoginFormValues) => {
      if (loginType === LoginType.AccountPwd) {
        handleAccountPwdLogin(values);
      } else if (loginType === LoginType.VerifyCode) {
        handleVerifyCodeLogin(values);
      }
    },
    [loginType, handleAccountPwdLogin, handleVerifyCodeLogin],
  );

  const handleSwitchTab = useCallback(
    (key: string) => {
      setLoginType(Number(key));
    },
    [setLoginType],
  );

  const handleCheckAutoLogin = useCallback((e: CheckboxChangeEvent) => {
    setRememberMe(e.target.checked);
  }, []);

  const handleForgetPwd = useCallback(() => {
    setCurrentOperate(LoginPageOperate.FindPwd);
  }, [setCurrentOperate]);

  const handleToRegister = useCallback(() => {
    const { search } = window.location;
    navigateRoute(`/register${search}`);
  }, [navigateRoute]);

  const handleEchoLoginInfo = useCallback(() => {
    const lastLoginInfoStr = localStorage.getItem('erp_login_info');
    const {
      loginMethod: lastLoginMethod,
      rememberMe: lastRememberMe,
      loginName: lastLoginName,
      encryptPassword: lastPwd,
      mobile: lastMobile,
      _t = 0,
    } = parseJSON<LoginStorageDTO>(lastLoginInfoStr) || {};
    if (onRememberMeLoginOverdue(_t, 'erp')) {
      // 登录信息超过7天 已过期
      return;
    }

    if (lastRememberMe === 'true') {
      setRememberMe(true);
      // 回显登录信息
      setLoginType(lastLoginMethod ?? LoginType.AccountPwd);
      if (lastLoginMethod === LoginType.AccountPwd) {
        // 密码登录
        form.setFieldsValue({
          loginName: lastLoginName,
          pwd: lastPwd ? decryptLoginPwd(lastPwd) : undefined,
        });
      } else if (lastLoginMethod === LoginType.VerifyCode) {
        // 验证码登录
        form.setFieldsValue({ mobile: lastMobile });
      }
    }
  }, [form, setLoginType]);

  useEffect(() => {
    handleEchoLoginInfo();
  }, [handleEchoLoginInfo]);

  return {
    ...params,
    form,
    rememberMe,
    loading,
    unfreezingPwdModalRef,
    onFinish,
    handleSwitchTab,
    handleForgetPwd,
    handleToRegister,
    handleCheckAutoLogin,
  };
};
