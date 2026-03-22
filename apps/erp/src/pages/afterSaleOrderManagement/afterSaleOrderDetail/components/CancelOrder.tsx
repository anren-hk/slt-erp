import {
  Button,
  Flex,
  Form,
  Modal,
  Typography,
  ApiSelect,
  msgSuccess,
} from '@slt/base-ui';
import { memo } from 'react';
import {
  omsOrderDetailCancelReason,
  omsOrderDetailCancelOrder,
} from '@slt/services';
import { useMutation } from '@slt/net-query';

type IProps = {
  saleOrderIds?: string[];
  reload?: () => void;
  onOk?: (value: { cancelOrderReason?: string }) => void;
  checkStatus?: () => Promise<boolean>;
  type?: 'button' | 'text';
};

const CancelOrder = memo((props: IProps) => {
  const { type = 'button' } = props;
  const [form] = Form.useForm<{
    cancelOrderReason?: string;
  }>();
  const { mutate: cancelOrder, isMutating: CancelLoading } = useMutation(
    omsOrderDetailCancelOrder,
  );

  return (
    <Modal
      title="取消订单"
      trigger={
        type === 'button' ? (
          <Button>取消订单</Button>
        ) : (
          <Typography.Text>取消订单</Typography.Text>
        )
      }
      type="edit"
      size="s"
      bodyProps={{ style: { overflowX: 'hidden' } }}
      onBeforeTrigger={props.checkStatus}
      footer={(onCancel) => (
        <Flex gap={8} justify="end">
          <Button onClick={onCancel}>取消</Button>
          <Button
            type="primary"
            loading={CancelLoading}
            onClick={async () => {
              form.validateFields().then(async (values) => {
                if (props.onOk) {
                  await props.onOk(values);
                  onCancel();
                } else {
                  const res = await cancelOrder({
                    saleOrderIds: props.saleOrderIds,
                    reasonCode: Number(values?.cancelOrderReason) || 0,
                  });
                  if (res.success) {
                    msgSuccess(`取消订单成功`);
                    props.reload && props?.reload();
                  }
                }
              });
            }}
          >
            确定
          </Button>
        </Flex>
      )}
    >
      <Form enableUnsavedWarning={false} autoFocusField={false} form={form}>
        <Form.Item
          label="取消原因"
          name="cancelOrderReason"
          required
          rules={[
            {
              required: true,
              message: '请选择取消订单原因',
            },
          ]}
        >
          <ApiSelect
            placeholder="请选择取消订单原因"
            request={omsOrderDetailCancelReason}
            fieldNames={{
              label: 'reason',
              value: 'code',
            }}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
});

export default CancelOrder;
