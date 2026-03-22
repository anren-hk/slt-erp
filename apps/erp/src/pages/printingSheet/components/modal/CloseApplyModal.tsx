import {
  Button,
  Flex,
  Form,
  Input,
  Modal,
  msgError,
  msgSuccess,
  Typography,
  type FormProps,
} from '@slt/base-ui';
import type { CloseApplyModalProps } from '../../types';
import { useMutation } from '@slt/net-query';
import {
  printingBillCloseOrder,
  printingBillCheckCloseOrder,
} from '@slt/services';
import { useState } from 'react';
import { MAX_REMARK_LENGTH } from '@slt/utils';

type FieldType = {
  /** 关闭原因 */
  closeReason: string;
};

/** 关闭印刷申请单提示弹窗 */
export const CloseApplyModal = (props: CloseApplyModalProps) => {
  const { record, cb, isBtn } = props;
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const { mutate: mutateCloseSheet, isMutating } = useMutation(
    printingBillCloseOrder,
  );
  const { mutate: mutateBillCheck } = useMutation(printingBillCheckCloseOrder);

  const closeSheet: FormProps<FieldType>['onFinish'] = async (values) => {
    const checkoutResult = await mutateBillCheck({
      id: record.id,
    });
    if (checkoutResult.success && checkoutResult.data) {
      const { continues, continuesResultList } = checkoutResult.data;
      if (!(continues && !continuesResultList?.length)) {
        msgError('该订单已确认报价，不允许关闭订单！');
        cb?.();
        setModalVisible(false);
        return;
      }
    }

    const res = await mutateCloseSheet({
      id: record.id,
      closeReason: values.closeReason,
    });
    if (res.success) {
      msgSuccess('操作成功');
      cb?.();
      setModalVisible(false);
    }
  };

  return (
    <Modal
      title="关闭印刷申请单"
      type="edit"
      confirmLoading={isMutating}
      open={modalVisible}
      onOk={() => form.submit()}
      onCancel={() => setModalVisible(false)}
      trigger={
        isBtn ? (
          <Button
            size="large"
            onClick={() => setModalVisible(true)}
            authId={{ authId: '2226', authType: 'hidden' }}
          >
            关闭订单
          </Button>
        ) : (
          <Typography.Link onClick={() => setModalVisible(true)} authId="2226">
            关闭订单
          </Typography.Link>
        )
      }
    >
      <Flex vertical>
        <Typography.Text className="mb-sm">
          说明：印刷申请单关闭后，将不能后续操作
        </Typography.Text>
        <Form
          enableUnsavedWarning={false}
          form={form}
          onFinish={closeSheet}
          autoComplete="off"
        >
          <Form.Item
            label="关闭原因"
            name="closeReason"
            rules={[{ required: true, message: '请输入关闭原因!' }]}
          >
            <Input.TextArea
              placeholder="请输入关闭原因"
              autoSize={{ minRows: 3, maxRows: 5 }}
              maxLength={MAX_REMARK_LENGTH}
            />
          </Form.Item>
        </Form>
      </Flex>
    </Modal>
  );
};
