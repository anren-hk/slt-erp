import { useCallback, useEffect, useState } from 'react';
import type { CheckboxChangeEvent } from '@slt/base-ui';
import { Form, msgError, msgSuccess, msgWarn } from '@slt/base-ui';
import type { LoginFormValues } from './Login.types';
import {
  OperateTerminalType,
  SystemLogType,
  decryptLoginPwd,
  encryptLoginPwd,
  onRememberMeLoginOverdue,
} from '@slt/utils';
import type { LoginStorageDTO } from '@slt/services';
import { anonBossLogin, logRecordLogin } from '@slt/services';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import { useLocation } from 'react-router-dom';
import { net } from '@slt/net';

export const useLogin = () => {
  const [form] = Form.useForm<LoginFormValues>();

  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const { search } = useLocation();
  const searchParams = new URLSearchParams(search ?? '');
  const redirectUrl = searchParams.get('redirectUrl');

  const handleForgetPwd = useCallback(() => {
    msgWarn('忘记密码请联系管理员重置密码');
  }, []);

  const handleCheckRememberMe = useCallback((e: CheckboxChangeEvent) => {
    setRememberMe(e.target.checked);
  }, []);

  /** 登录记录日志 */
  const handleLoginLog = useCallback(() => {
    const params = {
      logType: SystemLogType.BACKEND,
      operateTerminal: OperateTerminalType.PC,
    };
    void net.fetch(logRecordLogin(params));
  }, []);

  const handleUpdateLoginInfo = useCallback(
    (params: CommonRecord) => {
      if (rememberMe) {
        localStorage.setItem(
          'backend_login_info',
          JSON.stringify({ ...params, _t: new Date().getTime() }),
        );
      } else {
        localStorage.removeItem('backend_login_info');
      }
    },
    [rememberMe],
  );

  const handleFinish = useCallback(
    async (values: LoginFormValues) => {
      const { pwd, mobile } = values;
      const params = {
        mobile,
        rememberMe: rememberMe + '',
        encryptPassword: encryptLoginPwd(pwd),
      };

      setLoading(true);
      const res = await anonBossLogin(params).finally(() => {
        setLoading(false);
      });
      const { success, message } = res;
      if (success) {
        msgSuccess('登录成功');
        handleLoginLog();
        window.location.href = redirectUrl || '/index';
        handleUpdateLoginInfo(params);
      } else if (message && message !== 'success') {
        msgError(message);
      }
    },
    [redirectUrl, rememberMe, handleLoginLog, handleUpdateLoginInfo],
  );

  const handleEchoLoginInfo = useCallback(() => {
    const lastLoginInfoStr = localStorage.getItem('backend_login_info');
    const {
      rememberMe: lastRememberMe,
      encryptPassword: lastPwd,
      mobile: lastMobile,
      _t = 0,
    } = parseJSON<LoginStorageDTO>(lastLoginInfoStr) || {};
    if (onRememberMeLoginOverdue(_t, 'backend')) {
      // 登录信息超过7天 已过期
      return;
    }

    if (lastRememberMe === 'true') {
      setRememberMe(true);
      form.setFieldsValue({
        mobile: lastMobile,
        pwd: lastPwd ? decryptLoginPwd(lastPwd) : undefined,
      });
    }
  }, [form]);

  useEffect(() => {
    handleEchoLoginInfo();
  }, [handleEchoLoginInfo]);

  return {
    form,
    loading,
    rememberMe,
    handleFinish,
    handleForgetPwd,
    handleCheckRememberMe,
  };
};
