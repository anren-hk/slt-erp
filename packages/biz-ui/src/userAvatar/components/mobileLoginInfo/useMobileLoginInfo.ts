import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import type {
  MobileLoginFormValues,
  MobileLoginInfoProps,
} from './MobileLoginInfo.types';
import { userEditMobile } from '@slt/services';

export const useMobileLoginInfo = (params: MobileLoginInfoProps) => {
  const { userInfo, onUpdate } = params;
  const { mobile: originalMobile = '', admin } = userInfo || {};

  const [form] = Form.useForm<MobileLoginFormValues>();
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSaveInfo = useCallback(
    async (values: MobileLoginFormValues) => {
      const { newMobile = '', smsCode = '', oldSmsCode = '' } = values;

      setLoading(true);
      const res = await userEditMobile({
        mobile: newMobile,
        oldSmsCode,
        smsCode,
      }).finally(() => {
        setLoading(false);
      });
      const { success } = res;
      if (success) {
        msgSuccess('保存成功');
        setIsEdit(false);
        onUpdate?.(true);
      }
    },
    [onUpdate],
  );

  const handleUpdateMobile = useCallback(() => {
    if (isEdit) {
      // 保存
      form
        .validateFields(['newMobile', 'smsCode', 'oldSmsCode'])
        .then((values) => {
          handleSaveInfo(values);
        });
    } else {
      // 修改
      setIsEdit(true);
      form.resetFields(['newMobile', 'smsCode', 'oldSmsCode']);
    }
  }, [isEdit, form, handleSaveInfo]);

  useEffect(() => {
    form.setFieldsValue({ originalMobile });
  }, [originalMobile, form]);

  const showUpdateBtn = useMemo(() => !isEdit, [isEdit]);

  return {
    ...params,
    form,
    isEdit,
    loading,
    showUpdateBtn,
    originalMobile,
    handleUpdateMobile,
  };
};
