import React, { useCallback, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import type {
  UnfreezingPwdFormValues,
  UnfreezingPwdModalProps,
} from './UnfreezingPwdModal.types';
import { anonLoginUnfrozen } from '@slt/services';

export const useUnfreezingPwdModal = (params: UnfreezingPwdModalProps) => {
  const { loginName = '' } = params;
  const [form] = Form.useForm<UnfreezingPwdFormValues>();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCancel = useCallback(() => {
    setOpen(false);
    form.resetFields();
  }, [form]);

  const handleFinish = useCallback(
    async (values: UnfreezingPwdFormValues) => {
      const params = { ...values, loginName };
      setLoading(true);
      const res = await anonLoginUnfrozen(params).finally(() => {
        setLoading(false);
      });

      const { success } = res;
      if (success) {
        msgSuccess('验证成功');
        handleCancel();
      }
    },
    [loginName, handleCancel],
  );

  return {
    form,
    open,
    loading,
    setOpen,
    handleFinish,
    handleCancel,
  };
};
