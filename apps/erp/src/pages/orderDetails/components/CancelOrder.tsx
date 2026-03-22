import { Button, Flex, Form, Modal, Typography, Radio } from '@slt/base-ui';
import {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useState,
} from 'react';
import {
  omsOrderDetailCancelReason,
  omsOrderDetailCancelOrder,
  type OmsOrderDetailCancelReasonDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { batchOperationConfirm } from '@slt/biz-ui';
export interface CancelOrderRef {
  show: (cb?: () => Promise<boolean>, selectRowKeys?: string[]) => void;
}

type IProps = {
  authId?: string;
  saleOrderIds?: string[];
  reload?: () => void;
  onOk?: (value: { cancelOrderReason?: string }) => void;
  checkStatus?: () => Promise<boolean> | boolean;
  type?: 'button' | 'text';
  hideTrigger?: boolean;
};

const CancelOrder = forwardRef<CancelOrderRef, IProps>((props: IProps, ref) => {
  const { type = 'button', authId, checkStatus, hideTrigger } = props;
  const [selectRowKeys, setSelectRowKeys] = useState<string[]>([]);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [reasonList, setReasonList] = useState<OmsOrderDetailCancelReasonDTO[]>(
    [],
  );

  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<{
    cancelOrderReason?: string;
  }>();
  const { mutate: cancelOrder, isMutating: CancelLoading } = useMutation(
    omsOrderDetailCancelOrder,
  );

  const { mutate: queryCancelReasonList } = useMutation(
    omsOrderDetailCancelReason,
  );

  const show = useCallback(
    async (cb?: () => Promise<boolean>, selectRowKeys?: string[]) => {
      if (cb && selectRowKeys?.length) {
        setSelectRowKeys([]);
        const res = await cb();
        if (res) {
          setSelectRowKeys(selectRowKeys);
          setOpen(true);
        }
      } else {
        const check = await checkStatus?.();
        if (check) {
          setOpen(true);
        }
      }
    },
    [checkStatus],
  );

  const onCancel = () => {
    setOpen(false);
  };

  useImperativeHandle(ref, () => ({
    show,
  }));
  const getCancelReasonList = useCallback(async () => {
    const res = await queryCancelReasonList();
    if (res.success && res.data) {
      setReasonList(res.data || []);
    }
  }, [queryCancelReasonList]);

  const afterOpenChange = useCallback(
    (open: boolean) => {
      open && void getCancelReasonList();
    },
    [getCancelReasonList],
  );

  const handleCancel = useCallback(() => {
    form.resetFields();
    setConfirmLoading(false);
  }, [form]);

  return (
    <Modal
      title="取消订单"
      trigger={
        hideTrigger ? undefined : type === 'button' ? (
          <Button onClick={() => show()} authId={authId}>
            取消订单
          </Button>
        ) : (
          <Typography.Text onClick={() => show()} authId={authId}>
            取消订单
          </Typography.Text>
        )
      }
      open={open}
      type="edit"
      size="s"
      bodyProps={{ style: { overflowX: 'hidden' } }}
      footer={() => (
        <Flex gap={8} justify="end">
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button
            type="primary"
            loading={CancelLoading || confirmLoading}
            onClick={() => {
              void form.validateFields().then(async (values) => {
                if (props.onOk) {
                  setConfirmLoading(true);
                  props.onOk(values);
                  setConfirmLoading(false);
                  onCancel();
                } else {
                  const response = await cancelOrder({
                    saleOrderIds: selectRowKeys?.length
                      ? selectRowKeys
                      : props.saleOrderIds,
                    reasonCode: Number(values?.cancelOrderReason) || 0,
                  });
                  batchOperationConfirm({
                    response,
                    tableId: 'otherOrderOperateResult',
                    copyKey: 'key',
                    reload: props?.reload,
                    getTableColumns: () => [
                      {
                        title: '订单号',
                        key: 'key',
                        dataIndex: 'key',
                        width: '40%',
                      },
                      {
                        title: '失败原因',
                        key: 'failReason',
                        dataIndex: 'failReason',
                        width: '50%',
                      },
                    ],
                  });
                  const { failList } = response?.data || {};
                  if (failList && !failList.length) {
                    onCancel();
                  }
                }
              });
            }}
          >
            确定
          </Button>
        </Flex>
      )}
      afterOpenChange={afterOpenChange}
      onCancel={handleCancel}
    >
      <Form
        enableUnsavedWarning={false}
        autoFocusField={false}
        form={form}
        className="min-h-[120px]"
      >
        <Form.Item
          layout="vertical"
          label="选择取消订单原因"
          name="cancelOrderReason"
          required
          rules={[
            {
              required: true,
              message: '请选择取消订单原因',
            },
          ]}
        >
          <Radio.Group>
            {reasonList?.length > 0
              ? reasonList?.map((item) => {
                  return (
                    <Radio key={item.code} value={item.code} className="mb-xs">
                      {item.reason}
                    </Radio>
                  );
                })
              : null}
          </Radio.Group>
        </Form.Item>
      </Form>
    </Modal>
  );
});

export default CancelOrder;
