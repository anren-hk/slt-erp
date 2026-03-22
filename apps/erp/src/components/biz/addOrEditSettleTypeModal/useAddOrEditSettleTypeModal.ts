import React, { useCallback, useMemo, useState } from 'react';
import type {
  AddOrEditSettleTypeFormValues,
  AddOrEditSettleTypeModalProps,
} from './AddOrEditSettleTypeModal.types';
import { Form, msgSuccess } from '@slt/base-ui';
import type { AddOrEditFinanceSettleTypeParams } from '@slt/services';
import {
  financeSettleTypeConfigCreate,
  financeSettleTypeConfigUpdate,
} from '@slt/services';

export const useAddOrEditSettleTypeModal = (
  params: AddOrEditSettleTypeModalProps,
) => {
  const { type, record, reload } = params;
  const { id: recordId = 0, settleConfigNo, settleConfigName } = record ?? {};
  const isEdit = useMemo(() => type === 'edit', [type]);

  const [form] = Form.useForm<AddOrEditSettleTypeFormValues>();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleInit = useCallback(() => {
    setOpen(true);
    if (settleConfigNo && settleConfigName) {
      // 编辑 | 复制新增
      form.setFieldsValue({
        settleConfigNo,
        settleConfigName,
      });
    } else {
      form.resetFields();
    }
  }, [form, settleConfigNo, settleConfigName]);

  const handleCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const handleFinish = useCallback(
    async (values: AddOrEditSettleTypeFormValues) => {
      const params: AddOrEditFinanceSettleTypeParams = {
        ...values,
      };
      if (isEdit) {
        params.id = recordId;
      }

      const request = isEdit
        ? financeSettleTypeConfigUpdate
        : financeSettleTypeConfigCreate;

      setLoading(true);
      const res = await request(params).finally(() => {
        setLoading(false);
      });

      const { success, data } = res;
      if (success && data) {
        msgSuccess(`${isEdit ? '编辑' : '新增'}成功`);
        handleCancel();
        reload?.();
      }
    },
    [isEdit, recordId, handleCancel, reload],
  );

  return {
    ...params,
    isEdit,
    form,
    loading,
    open,
    handleCancel,
    handleFinish,
    handleInit,
  };
};
