import React, { useCallback } from 'react';
import {
  Flex,
  Alert,
  Form,
  Switch,
  InputNumber,
  Typography,
  Modal,
  msgSuccess,
} from '@slt/base-ui';
import { omsBusinessConfigUpdate } from '@slt/services';
import { useMutation } from '@slt/net-query';

export type InterceptLossOrderConfigDTO = {
  interceptLosses?: boolean;
  interceptLossesAmount?: number;
};

type Props = {
  visible: boolean;
  configInfo?: InterceptLossOrderConfigDTO;
  onCancel: (value?: InterceptLossOrderConfigDTO) => void;
};

/**拦截亏损订单 */
export const InterceptLossOrderSetting: React.FC<Props> = (props: Props) => {
  const { visible, configInfo, onCancel } = props;

  const [form] = Form.useForm<{
    interceptLosses: boolean;
    interceptLossesAmount: number;
  }>();

  const { mutate: updateConfig, isMutating: loading } = useMutation(
    omsBusinessConfigUpdate,
  );

  const onAfterOpenChange = useCallback(
    (value: boolean) => {
      value && form.setFieldsValue(configInfo || {});
    },
    [configInfo, form],
  );

  const handleSave = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const { interceptLosses, interceptLossesAmount } = values;
      const res = await updateConfig({
        group: 1,
        interceptLosses: Number(interceptLosses),
        interceptLossesAmount,
      });
      if (res.success) {
        msgSuccess('保存成功');
        form.resetFields();
        onCancel({
          interceptLosses,
          interceptLossesAmount,
        });
      }
    });
  }, [form, onCancel, updateConfig]);

  return (
    <Modal
      title="拦截亏损订单"
      type="edit"
      size="m"
      destroyOnClose
      open={visible}
      confirmLoading={loading}
      onOk={handleSave}
      onCancel={() => onCancel()}
      afterOpenChange={onAfterOpenChange}
    >
      <Form form={form} enableUnsavedWarning={false}>
        <Alert
          type="warning"
          message="开启亏损订单拦截后，审核订单时系统将自动拦截亏损订单，不会推送给供货商（换货、补发订单不拦截）"
          className="mb-xs"
        />
        <Form.Item
          name="interceptLosses"
          valuePropName="checked"
          label="拦截亏损订单"
        >
          <Switch />
        </Form.Item>
        <Flex align="center" gap={8}>
          <Typography.Text>亏损金额 {'>'}</Typography.Text>
          <Form.Item
            name="interceptLossesAmount"
            style={{ marginBottom: 0 }}
            rules={[{ required: true, message: '值不能为空' }]}
          >
            <InputNumber min={0} type="price" style={{ width: 'w-[20]' }} />
          </Form.Item>
          <Typography.Text>元时，自动拦截订单</Typography.Text>
        </Flex>
        <Form.Item className="mb-xs">
          <Typography.Text className="text-text-tertiary">
            亏损金额=分销采购金额（含运费） - 商家实收金额（含运费）
          </Typography.Text>
        </Form.Item>
      </Form>
    </Modal>
  );
};
