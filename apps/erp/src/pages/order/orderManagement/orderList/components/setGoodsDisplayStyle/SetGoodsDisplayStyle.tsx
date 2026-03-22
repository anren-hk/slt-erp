import { useCallback } from 'react';
import { Form, MenuOutlined, Modal, msgSuccess, Radio } from '@slt/base-ui';
import { OrderGoodsDisplayStyleEnum } from '../../../constants';
import { useActions } from '@/store/system';
import { useMutation } from '@slt/net-query';
import { omsBusinessConfigUpdate } from '@slt/services';

type Props = {
  saleOrderGoodsDisplayType?: number;
};

/**商品显示样式 */
export const SetGoodsDisplayStyle = (props: Props) => {
  const { saleOrderGoodsDisplayType = OrderGoodsDisplayStyleEnum.GoodsImg } =
    props;
  const [form] = Form.useForm<{ saleOrderGoodsDisplayType: number }>();

  const { mutate: updateConfig, isMutating: loading } = useMutation(
    omsBusinessConfigUpdate,
  );

  const { setOrderLayoutInfo } = useActions();

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        form.setFieldsValue({ saleOrderGoodsDisplayType });
      }
    },
    [form, saleOrderGoodsDisplayType],
  );

  const handleCancel = useCallback(() => {
    form.resetFields();
  }, [form]);

  const handleOk = useCallback(
    (cb: () => void) => {
      void form.validateFields().then(async (values) => {
        const params = {
          group: 1,
          ...values,
        };
        const res = await updateConfig(params);
        if (res.success) {
          msgSuccess('保存成功');
          cb?.();
          handleCancel();
          setOrderLayoutInfo(values);
        }
      });
    },
    [form, handleCancel, setOrderLayoutInfo, updateConfig],
  );

  return (
    <Modal
      type="edit"
      size="s"
      title="商品显示样式"
      trigger={
        <MenuOutlined
          className="cursor-pointer text-primary"
          title="商品显示样式"
        />
      }
      confirmLoading={loading}
      afterOpenChange={onOpenChange}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Form form={form} enableUnsavedWarning={false}>
        <Form.Item label="" name="saleOrderGoodsDisplayType">
          <Radio.Group
            options={[
              { label: '商品图片', value: OrderGoodsDisplayStyleEnum.GoodsImg },
              {
                label: '商品图片+规格编码',
                value: OrderGoodsDisplayStyleEnum.GoodsImgSkuCode,
              },
              { label: '规格编码', value: OrderGoodsDisplayStyleEnum.SkuCode },
            ]}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
