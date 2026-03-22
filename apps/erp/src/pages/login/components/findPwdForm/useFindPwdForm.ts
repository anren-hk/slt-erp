import React, { useCallback, useState } from 'react';
import type { FindPwdFormProps, FindPwdFormValues } from './FindPwdForm.types';
import { Form } from '@slt/base-ui';
import { anonUserEditPwd, anonUserFindPwd } from '@slt/services';
import { encryptLoginPwd } from '@slt/utils';

export const useFindPwdForm = (params: FindPwdFormProps) => {
  const { onBackLogin } = params;
  const [form] = Form.useForm<FindPwdFormValues>();

  const [loading, setLoading] = useState(false);
  const [verifyInfo, setVerifyInfo] = useState<{
    mobile: string;
    code: string;
  }>();
  const [step, setStep] = useState<'mobileVerify' | 'setNewPwd' | 'finish'>(
    'mobileVerify',
  );

  /** 校验手机号 */
  const handleVerifyMobile = useCallback(async (values: FindPwdFormValues) => {
    const { mobile, code } = values;
    if (!mobile || !code) {
      return;
    }

    setLoading(true);
    const res = await anonUserFindPwd({ mobile, smsCode: code }).finally(() => {
      setLoading(false);
    });

    const { success } = res || {};
    if (success) {
      setVerifyInfo({ mobile, code });
      setStep('setNewPwd');
    }
  }, []);

  /** 保存新密码 */
  const handleSaveNewPwd = useCallback(
    async (values: FindPwdFormValues) => {
      const { newPassword, confirmNewPassword } = values;
      if (!newPassword || !confirmNewPassword || !verifyInfo) {
        return;
      }

      const params = {
        mobile: verifyInfo.mobile,
        smsCode: verifyInfo.code,
        encryptPassword: encryptLoginPwd(newPassword),
        encryptCheckPassword: encryptLoginPwd(confirmNewPassword),
      };
      setLoading(true);
      const res = await anonUserEditPwd(params).finally(() => {
        setLoading(false);
      });

      const { success } = res || {};
      if (success) {
        setStep('finish');
      }
    },
    [verifyInfo],
  );

  const handleSubmit = useCallback(() => {
    form.validateFields().then((values) => {
      if (step === 'mobileVerify') {
        // 校验手机号
        handleVerifyMobile(values);
      } else if (step === 'setNewPwd') {
        // 保存新密码
        handleSaveNewPwd(values);
      }
    });
  }, [form, step, handleVerifyMobile, handleSaveNewPwd]);

  const handleBackToLogin = useCallback(() => {
    form.resetFields();
    onBackLogin();
  }, [form, onBackLogin]);

  return {
    ...params,
    form,
    step,
    loading,
    handleSubmit,
    handleBackToLogin,
  };
};
