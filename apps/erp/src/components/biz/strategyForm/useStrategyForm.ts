import { useCallback, useEffect, useState } from 'react';
import { msgSuccess } from '@slt/base-ui';
import type { StrategyFormProps } from './StrategyForm.types';
import { useActions } from '@/store/system';
import {
  omsOrderStrategyCreateUpdate,
  omsOrderStrategySelectById,
} from '@slt/services';
import { net } from '@slt/net';
import {
  formatOrderStrategyFormValues,
  formatEchoStrategyDetail,
} from './utils';

export const useStrategyForm = (params: StrategyFormProps) => {
  const {
    form,
    isEdit = false,
    strategyType,
    echoId = '',
    onValidate,
    onEcho,
  } = params;

  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();
  const [echoLoading, setEchoLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const handleSubmit = useCallback(async () => {
    const isValid = await (onValidate ? onValidate() : true);
    void form.validateFields().then(async (values) => {
      if (!isValid) {
        return;
      }

      const params = formatOrderStrategyFormValues({
        values,
        strategyType,
        editId: echoId,
      });
      setSaveLoading(true);
      const res = await net
        .fetch(omsOrderStrategyCreateUpdate(params))
        .finally(() => {
          setSaveLoading(false);
        });
      if (res.success) {
        msgSuccess(`${isEdit ? '编辑' : '新增'}成功`);
        closeAndRefreshPrevTab();
      }
    });
  }, [form, isEdit, strategyType, echoId, onValidate, closeAndRefreshPrevTab]);

  const handleEchoFormValues = useCallback(async () => {
    if (!echoId) {
      return;
    }

    setEchoLoading(true);
    const res = await net
      .fetch(
        omsOrderStrategySelectById({
          id: echoId,
          strategyType,
        }),
      )
      .finally(() => {
        setEchoLoading(false);
      });
    if (res.success && res.data) {
      const formValues = formatEchoStrategyDetail(res.data, strategyType);
      form.setFieldsValue(formValues);
      onEcho?.(formValues);
    }
  }, [form, echoId, strategyType, onEcho]);

  useEffect(() => {
    if (isEdit) {
      void handleEchoFormValues();
    }
  }, [isEdit, handleEchoFormValues]);

  return {
    ...params,
    form,
    echoLoading,
    saveLoading,
    handleSubmit,
    handleCancel,
  };
};
