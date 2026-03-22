import React, { useCallback, useEffect, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import type { YTResponse } from '@slt/net';
import { encryptLoginPwd } from '@slt/utils';
import { userEditLoginName, userEditPwd } from '@slt/services';
import type {
  PasswordLoginFormValues,
  PasswordLoginInfoProps,
} from './PasswordLoginInfo.types';

export const usePasswordLoginInfo = (params: PasswordLoginInfoProps) => {
  const { isBackend, userInfo, onUpdate } = params;
  const { loginName, mobile = '' } = userInfo || {};

  const [form] = Form.useForm<PasswordLoginFormValues>();
  const [editStatus, setEditStatus] = useState({
    name: false,
    pwd: false,
  });
  const [loading, setLoading] = useState({
    name: false,
    pwd: false,
  });

  const newPwd = Form.useWatch('newPwd', form);

  useEffect(() => {
    form.setFieldsValue({
      name: loginName,
      mobile,
    });
  }, [loginName, form, mobile]);

  const handleSaveInfo = useCallback(
    async (
      key: 'name' | 'pwd',
      request: () => Promise<YTResponse<boolean>>,
    ) => {
      setLoading((prev) => ({ ...prev, [key]: true }));
      const res = await request().finally(() => {
        setLoading((prev) => ({ ...prev, [key]: false }));
      });
      const { success } = res;
      if (success) {
        msgSuccess('保存成功');
        setEditStatus((prev) => ({ ...prev, [key]: false }));
        onUpdate?.(true);
      }
    },
    [onUpdate],
  );

  /** 修改账户名 */
  const handleUpdateName = useCallback(async () => {
    if (editStatus.name) {
      // 保存
      const { name } = await form.validateFields(['name']);
      if (!name) {
        return;
      }

      const params = { loginName: name.trim() };
      handleSaveInfo('name', () => userEditLoginName(params));
    } else {
      // 修改
      setEditStatus((prev) => ({
        ...prev,
        name: true,
      }));
    }
  }, [editStatus.name, form, handleSaveInfo]);

  /** 修改密码 */
  const handleUpdatePwd = useCallback(async () => {
    if (editStatus.pwd) {
      // 保存
      const { newPwd, confirmPwd } = await form.validateFields([
        'newPwd',
        'confirmPwd',
      ]);
      if (!newPwd || !confirmPwd) {
        return;
      }

      const params = {
        encryptPassword: encryptLoginPwd(newPwd),
        encryptCheckPassword: encryptLoginPwd(confirmPwd),
      };
      handleSaveInfo('pwd', () => userEditPwd(params));
    } else {
      // 修改
      setEditStatus((prev) => ({
        ...prev,
        pwd: true,
      }));
      form.resetFields(['newPwd', 'confirmPwd']);
    }
  }, [editStatus.pwd, form, handleSaveInfo]);

  return {
    ...params,
    form,
    newPwd,
    editStatus,
    loading,
    handleUpdateName,
    handleUpdatePwd,
  };
};
