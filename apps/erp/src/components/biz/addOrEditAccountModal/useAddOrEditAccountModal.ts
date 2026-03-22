import React, { useCallback, useMemo, useState } from 'react';
import type {
  AddOrEditAccountFormValues,
  AddOrEditAccountModalProps,
} from './AddOrEditAccountModal.types';
import { Form, msgSuccess } from '@slt/base-ui';
import type { AddOrEditSettleAccountParams } from '@slt/services';
import {
  financeSettleAccountCreate,
  financeSettleAccountUpdate,
} from '@slt/services';

export const useAddOrEditAccountModal = (
  params: AddOrEditAccountModalProps,
) => {
  const { type, record, accountTypeOptions = [], reload } = params;
  const { id: recordId } = record ?? {};
  const isEdit = useMemo(() => type === 'edit', [type]);

  const [form] = Form.useForm<AddOrEditAccountFormValues>();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleInit = useCallback(() => {
    setOpen(true);
    if (record) {
      // 编辑 | 复制新增
      const {
        settleAccountType: accountType,
        settleTypeConfigId: configId,
        settleTypeConfigName: configName,
        ...rest
      } = record;
      form.setFieldsValue({
        ...rest,
        settleAccountType: String(accountType),
        settleTypeConfig:
          Number(configId) !== -1 && configName
            ? { value: String(configId), label: configName }
            : undefined, // 未设置结算方式，列表默认返回-1值，这种情况不回显
      });
    } else {
      form.resetFields();
    }
  }, [form, record]);

  const handleCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const handleFinish = useCallback(
    async (values: AddOrEditAccountFormValues) => {
      const { settleTypeConfig, ...rest } = values;
      const params: AddOrEditSettleAccountParams = {
        ...rest,
      };
      if (settleTypeConfig?.value) {
        params.settleTypeConfigId = settleTypeConfig.value + '';
      }
      if (isEdit && recordId) {
        params.id = recordId;
      }

      const request = isEdit
        ? financeSettleAccountUpdate
        : financeSettleAccountCreate;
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

  /** 账户类型-现金 */
  const cashAccountType = useMemo(
    () => accountTypeOptions?.find((r) => r?.key?.includes('现金'))?.value,
    [accountTypeOptions],
  );

  return {
    ...params,
    form,
    loading,
    open,
    isEdit,
    accountTypeOptions,
    cashAccountType,
    handleInit,
    handleCancel,
    handleFinish,
  };
};
