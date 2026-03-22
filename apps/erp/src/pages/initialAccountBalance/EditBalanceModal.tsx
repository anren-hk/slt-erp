import {
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicOpeningAccountUpdate,
  type OpeningAccountVO,
} from '@slt/services';
import { maxInputPrice, negativeInputPrice } from '@slt/utils';
import { Fragment, useCallback, useState } from 'react';
import type { EditModalFormData } from './types';

type Props = {
  record: OpeningAccountVO;
  reload: () => Promise<void>;
};

/**
 * @description 修改期初余额
 * @author anye
 * @date 2025-01-09
 */
export const EditBalanceModal = (props: Props) => {
  const { record, reload } = props;
  const {
    id: recordId,
    settleAccountName,
    settleAccountNo,
    openingAccount,
  } = record;

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form] = Form.useForm<EditModalFormData>();

  const { mutate: mutateUpdate } = useMutation(basicOpeningAccountUpdate);

  const echoData = useCallback(() => {
    form.setFieldsValue({
      accountInfo: `${settleAccountName} / ${settleAccountNo}`,
      openingAccount: Number(openingAccount || 0),
    });
  }, [form, openingAccount, settleAccountName, settleAccountNo]);

  const showModal = useCallback(() => {
    setModalOpen(true);

    echoData();
  }, [echoData]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onFormFinish = useCallback(
    async (values: EditModalFormData) => {
      setConfirmLoading(true);
      const { data } = await mutateUpdate({
        id: recordId,
        openingAccount: values.openingAccount || 0,
      });
      setConfirmLoading(false);

      if (data) {
        message.success('保存成功');
        reload();
        closeModal();
      }
    },
    [closeModal, mutateUpdate, recordId, reload],
  );

  return (
    <Fragment>
      <Typography.Link onClick={showModal}>修改期初余额</Typography.Link>

      <Modal
        title="修改期初余额"
        open={modalOpen}
        type="edit"
        okText="保存"
        destroyOnClose
        confirmLoading={confirmLoading}
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
      >
        <Form
          form={form}
          labelWidth={63}
          enableUnsavedWarning={false}
          onFinish={onFormFinish}
        >
          <Form.Item label="账户" name="accountInfo">
            <Input placeholder="账户名称 / 账户编号" disabled />
          </Form.Item>

          <Form.Item
            label="期初余额"
            name="openingAccount"
            rules={[{ required: true, message: '请输入期初余额' }]}
          >
            <InputNumber
              min={negativeInputPrice}
              max={maxInputPrice}
              precision={2}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Fragment>
  );
};
