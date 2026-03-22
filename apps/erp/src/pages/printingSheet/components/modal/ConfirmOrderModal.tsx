import {
  Button,
  Flex,
  Form,
  Input,
  Modal,
  msgSuccess,
  msgWarn,
  Space,
  Typography,
} from '@slt/base-ui';
import { NotifyBillStatusType, type BatchConfirmModalProps } from '../../types';
import { useMutation } from '@slt/net-query';
import {
  printingBillBatchReceiveOrder,
  printingBillBatchRejectOrder,
} from '@slt/services';
import { useCallback, useMemo, useState } from 'react';
import { MAX_REMARK_LENGTH } from '@slt/utils';

const { Text } = Typography;

/** 确认订单提示弹窗 */
export const ConfirmOrderModal = (props: BatchConfirmModalProps) => {
  const { record, cb, isBtn, tableRef } = props;
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [form] = Form.useForm<{ orderAcceptRemark: string }>();

  const { mutate: mutateConfirmOrder } = useMutation(
    printingBillBatchReceiveOrder,
  );
  const { mutate: mutateRejectOrder } = useMutation(
    printingBillBatchRejectOrder,
  );

  const getOrderCount = () => {
    return record
      ? 1
      : tableRef?.current?.getSelectedRows().selectedRows.length || 0;
  };

  const getPrintCount = () => {
    return record
      ? record.qty
      : tableRef?.current
          ?.getSelectedRows()
          .selectedRows.reduce(
            (prev, curr) => prev + Number(curr?.qty ?? 0),
            0,
          ) || 0;
  };

  const confirmOrder = async (isAccept: boolean) => {
    setIsLoading(true);
    const values = form.getFieldsValue();
    const { orderAcceptRemark } = values;
    const ids = record
      ? [record.id]
      : tableRef?.current
          ?.getSelectedRows()
          .selectedRows.map((record) => record.id) || [];
    let res;
    if (isAccept) {
      res = await mutateConfirmOrder({
        ids,
        orderAcceptRemark,
      });
    } else {
      res = await mutateRejectOrder({
        ids,
        orderAcceptRemark,
      });
    }

    setIsLoading(false);
    if (res.success) {
      msgSuccess('操作成功');
      cb?.();
      setModalVisible(false);
    }
  };

  const handleShowModal = useCallback(() => {
    if (record) {
      setModalVisible(true);
      return;
    }

    const selectedRows =
      tableRef?.current?.getSelectedRows().selectedRows || [];
    if (selectedRows.length === 0) {
      msgWarn('请先勾选数据');
      return;
    }

    const hasNotPendingOrder = selectedRows.some((record) => {
      return record.billStatus !== NotifyBillStatusType.待接单;
    });

    if (hasNotPendingOrder) {
      msgWarn('请勾选【待接单】的订单操作');
      return;
    }

    setModalVisible(true);
  }, [record, tableRef]);

  const handleCancel = () => {
    setModalVisible(false);
    form.resetFields();
  };

  const triggerElm = useMemo(() => {
    if (!record) {
      return (
        <Button
          type="primary"
          onClick={handleShowModal}
          authId={{ authId: '2229', authType: 'hidden' }}
        >
          批量确认
        </Button>
      );
    }
    if (isBtn) {
      return (
        <Button
          type="primary"
          size="large"
          onClick={() => setModalVisible(true)}
          authId={{ authId: '2229', authType: 'hidden' }}
        >
          确认订单
        </Button>
      );
    }
    return (
      <Typography.Link onClick={() => setModalVisible(true)} authId="2229">
        确认订单
      </Typography.Link>
    );
  }, [record, isBtn, handleShowModal]);

  return (
    <Modal
      title="确认订单"
      type="edit"
      confirmLoading={isLoading}
      open={modalVisible}
      onCancel={handleCancel}
      trigger={triggerElm}
      footer={() => {
        return (
          <Flex justify="end">
            <Space>
              <Button onClick={() => confirmOrder(false)}>拒绝订单</Button>
              <Button type="primary" onClick={() => confirmOrder(true)}>
                接受订单
              </Button>
            </Space>
          </Flex>
        );
      }}
    >
      <Flex vertical>
        <Text className="mb-sm">请确认订单信息</Text>
        <Text className="mb-sm">订单：{`${getOrderCount()}笔`}</Text>
        <Text className="mb-sm">印数：{getPrintCount()}</Text>
        <Form enableUnsavedWarning={false} form={form}>
          <Form.Item label="接单备注" name="orderAcceptRemark">
            <Input.TextArea
              placeholder="请输入"
              autoSize={{ minRows: 3, maxRows: 5 }}
              maxLength={MAX_REMARK_LENGTH}
            />
          </Form.Item>
        </Form>
      </Flex>
    </Modal>
  );
};
