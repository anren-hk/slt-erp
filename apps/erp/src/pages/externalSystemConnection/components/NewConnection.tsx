import { authIdsMap } from '@/constants/authIds';
import {
  ApiSelect,
  Button,
  Checkbox,
  Form,
  Modal,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { hubDockingERPAdd, hubDockingERPSupports } from '@slt/services';
import { useCallback } from 'react';

export const NewConnection = (props: { onAddSuccess: () => void }) => {
  const { onAddSuccess } = props;

  const [form] = Form.useForm<{
    erpType: string;
    autoPushGoodsToErp: boolean;
  }>();

  const { mutate: dockingERPAdd, isMutating } = useMutation(hubDockingERPAdd);

  const handleOk = useCallback(
    async (cb: () => void) => {
      const { erpType, autoPushGoodsToErp } = form.getFieldsValue();
      const res = await dockingERPAdd({
        erpType,
        conf: { autoPushGoodsToErp },
      });
      if (res.success) {
        msgSuccess('新增ERP成功');
        onAddSuccess();
        form.resetFields();
        cb();
      }
    },
    [form, dockingERPAdd, onAddSuccess],
  );

  const handleCancel = useCallback(() => {
    form.resetFields();
  }, [form]);

  return (
    <Modal
      title="新增对接"
      type="edit"
      trigger={
        <Button authId={authIdsMap.externalSystemConnection.add} type="primary">
          新增对接
        </Button>
      }
      onOk={handleOk}
      okButtonProps={{ loading: isMutating }}
      onCancel={handleCancel}
    >
      <Form
        enableUnsavedWarning={false}
        form={form}
        initialValues={{ autoPushGoodsToErp: true }}
      >
        <Form.Item
          label="三方系统类型"
          name="erpType"
          rules={[
            {
              required: true,
              message: '请选择三方系统类型',
            },
          ]}
        >
          <ApiSelect
            request={hubDockingERPSupports}
            fieldNames={{
              label: 'name',
              value: 'type',
            }}
          />
        </Form.Item>
        <Typography.Text strong>对接设置</Typography.Text>
        <Form.Item label="" name="autoPushGoodsToErp" valuePropName="checked">
          <Checkbox>自动推送商品</Checkbox>
        </Form.Item>
      </Form>
    </Modal>
  );
};
