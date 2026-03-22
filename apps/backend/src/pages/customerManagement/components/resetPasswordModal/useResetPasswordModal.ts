import React, { useCallback, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import type {
  ResetPasswordFormValues,
  ResetPasswordModalProps,
} from './ResetPasswordModal.types';
import type { UserBakResetPwdParams } from '@slt/services';
import { userBakResetPwd } from '@slt/services';
import { encryptLoginPwd } from '@slt/utils';
import { useUserInfo } from '@/store/system';

export const useResetPasswordModal = (params: ResetPasswordModalProps) => {
  const { record, reload } = params;
  const { id: tenantId = 0 } = record || {};
  const userInfo = useUserInfo();
  const { mobile = '' } = userInfo || {};

  const [form] = Form.useForm<ResetPasswordFormValues>();
  const [loading, setLoading] = useState(false);

  const handleInit = useCallback(() => {
    form.resetFields();
    form.setFieldsValue({ mobile });
  }, [form, mobile]);

  const handleFinish = useCallback(
    async (cb: () => void) => {
      const values = await form.validateFields();
      const { newPwd = '', confirmPwd = '', mobile, ...rest } = values;
      const params: UserBakResetPwdParams = {
        ...rest,
        tenantId,
        encryptPassword: encryptLoginPwd(newPwd),
        encryptCheckPassword: encryptLoginPwd(confirmPwd),
      };

      setLoading(true);
      const res = await userBakResetPwd(params).finally(() => {
        setLoading(false);
      });
      const { success } = res;
      if (success) {
        msgSuccess('操作成功');
        cb?.();
        reload?.();
      }
    },
    [form, tenantId, reload],
  );

  return {
    ...params,
    form,
    loading,
    handleInit,
    handleFinish,
  };
};
