import { useCallback, useState } from 'react';
import { Form, msgError } from '@slt/base-ui';
import type { RegisterFormValues } from './Register.types';
import { AESDecrypt, encryptLoginPwd } from '@slt/utils';
import { anonRegister, type AnonRegisterParams } from '@slt/services';
import { routerMap } from '../../router/routerMap';
import { useNavigateRoute } from '@/hooks/useNavigateRoute';
import { useLocation } from 'react-router-dom';
import { isEmpty } from 'lodash-es';
import type { EchoFormValues } from '@/index/components/inviteSupplierProcessModal/types';
import { parseJSON } from '@slt/base-utils';

export const useRegister = () => {
  const [form] = Form.useForm<RegisterFormValues>();
  const { navigateRoute } = useNavigateRoute();

  const { search } = useLocation();
  const searchParams = new URLSearchParams(search ?? '');
  const redirectUrl = searchParams.get('redirectUrl');
  const inviteUserId = searchParams.get('inviteUserId') ?? '';
  const inviteTenantId = searchParams.get('inviteTenantId');
  const needReview = searchParams.get('needReview');
  const [loading, setLoading] = useState(false);
  const [registerStatus, setRegisterStatus] = useState<'register' | 'success'>(
    'register',
  );
  const channelDetailId = searchParams.get('channelDetailId');

  const promotionContent = searchParams.get('promotionContent');

  const decryptCode = (code: string) => {
    const suffix = 'QWERTYUIOPQPALZM';
    const decryptCode = AESDecrypt(code, suffix);
    return parseJSON<EchoFormValues>(decryptCode, 'object');
  };

  const handleToLogin = useCallback(() => {
    const url = `${routerMap.login.route}${search}`;

    navigateRoute(url);
  }, [navigateRoute, search]);

  const handleToHomePage = useCallback(() => {
    window.location.href = redirectUrl || '/index';
  }, [redirectUrl]);

  const handleFinish = useCallback(
    async (values: RegisterFormValues) => {
      const {
        pwd,
        agreement,
        loginName,
        tenantName,
        confirmPassword,
        ...rest
      } = values;
      const params: AnonRegisterParams = {
        encryptPassword: encryptLoginPwd(pwd),
        loginName: loginName.trim(),
        tenantName: tenantName.trim(),
        ...rest,
      };

      if (inviteUserId) {
        // 打开邀请链接，进行注册
        params.inviteUserId = decryptCode(decodeURIComponent(inviteUserId));
      }
      if (!isEmpty(promotionContent) && !isEmpty(needReview) && inviteUserId) {
        params.inviteUserId = inviteUserId;
      }
      if (inviteTenantId) {
        params.inviteTenantId = inviteTenantId;
      }
      if (channelDetailId) {
        params.channelDetailId = channelDetailId;
      }

      setLoading(true);
      const res = await anonRegister(params).finally(() => {
        setLoading(false);
      });

      const { success, message } = res;
      if (success) {
        setRegisterStatus('success');
      } else if (message && message !== 'success') {
        msgError(message);
      }
    },
    [
      inviteUserId,
      promotionContent,
      needReview,
      inviteTenantId,
      channelDetailId,
    ],
  );

  return {
    form,
    registerStatus,
    loading,
    handleToLogin,
    handleFinish,
    handleToHomePage,
  };
};
