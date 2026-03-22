import { Form, msgSuccess } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { omsBusinessConfigGet, omsBusinessConfigUpdate } from '@slt/services';

type FormValues = {
  mallOrderTransfer: boolean;
  mallOrderFinishNotTransfer: boolean;
};

/**转单配置 */
export const useTransferOrderConfigModal = () => {
  const { mutate: getConfig, isMutating } = useMutation(omsBusinessConfigGet);
  const { mutate: updateConfig, isMutating: isUpdating } = useMutation(
    omsBusinessConfigUpdate,
  );

  const [form] = Form.useForm<FormValues>();

  const handleInit = async () => {
    const res = await getConfig({
      group: 2, // 2 为 原始订单
    });
    if (res.success) {
      const { mallOrderTransfer = 0, mallOrderFinishNotTransfer = 0 } =
        res.data || {};
      form.setFieldsValue({
        mallOrderTransfer: Boolean(mallOrderTransfer),
        mallOrderFinishNotTransfer: Boolean(mallOrderFinishNotTransfer),
      });
    }
    return true;
  };

  const handleOk = (callback: () => void) => {
    void form.validateFields().then(async (values) => {
      const { mallOrderTransfer = false, mallOrderFinishNotTransfer = false } =
        values;
      const res = await updateConfig({
        group: 2, // 2 为 原始订单
        mallOrderTransfer: Number(mallOrderTransfer),
        mallOrderFinishNotTransfer: Number(mallOrderFinishNotTransfer),
      });

      if (res.success) {
        msgSuccess('更新成功');
        form.resetFields();
        callback();
      }
    });
  };

  return {
    form,
    isMutating,
    isUpdating,
    handleOk,
    handleInit,
  };
};
