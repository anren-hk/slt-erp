import type { OrderStrategyFormValues } from '@/components/biz';
import {
  formatEchoStrategyDetail,
  formatOrderStrategyFormValues,
  OrderStrategyType,
} from '@/components/biz';
import { Form, msgSuccess } from '@slt/base-ui';
import { net } from '@slt/net';
import {
  omsOrderStrategyCreateUpdate,
  omsOrderStrategySelectMergeByTenant,
} from '@slt/services';
import { useRequest } from 'ahooks';
import { useCallback, useEffect, useState } from 'react';

export const useMergeRuleForm = () => {
  const [form] = Form.useForm<OrderStrategyFormValues>();
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState<string>();

  const { loading: spinning, runAsync: echoRunAsync } = useRequest(() =>
    net.fetch(omsOrderStrategySelectMergeByTenant()),
  );

  const handleSubmit = useCallback(() => {
    form.submit();
  }, [form]);

  const handleFinish = useCallback(
    async (values: OrderStrategyFormValues) => {
      const params = formatOrderStrategyFormValues({
        editId,
        values,
        strategyType: OrderStrategyType['合并规则'],
      });

      setLoading(true);
      const res = await net
        .fetch(omsOrderStrategyCreateUpdate(params))
        .finally(() => {
          setLoading(false);
        });
      if (res.success) {
        msgSuccess(`修改成功`);
      }
    },
    [editId],
  );

  const handleEcho = useCallback(async () => {
    const res = await echoRunAsync();
    if (res.success && res.data) {
      setEditId(res.data?.id);
      const formValues = formatEchoStrategyDetail(res.data);
      form.setFieldsValue(formValues);
    }
  }, [form, echoRunAsync]);

  useEffect(() => {
    handleEcho();
  }, [handleEcho]);

  return {
    form,
    loading,
    spinning,
    handleSubmit,
    handleFinish,
  };
};
