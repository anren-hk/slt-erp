import { Button, Form, message, Modal } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import { Fragment, useCallback, useState } from 'react';
import { AddOrEditModalContent } from './AddOrEditModalContent';
import type { AddOrEditModalFormData } from './types';

type Props = {
  reload: () => Promise<void>;
  mutateGoodsSpuTypeSave: (data: {
    id?: number;
    name: string;
  }) => Promise<NetQueryDataType<boolean>>;
};

export const AddModal = (props: Props) => {
  const { reload, mutateGoodsSpuTypeSave } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form] = Form.useForm<AddOrEditModalFormData>();

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onModalCancel = useCallback(() => {
    closeModal();
  }, [closeModal]);

  const onFormFinish = useCallback(
    async (values: AddOrEditModalFormData) => {
      const { name } = values;

      setConfirmLoading(true);
      const { data } = await mutateGoodsSpuTypeSave({ name });
      setConfirmLoading(false);

      if (data) {
        message.success('新增成功');
        reload();
        closeModal();
      }
    },
    [closeModal, mutateGoodsSpuTypeSave, reload],
  );

  return (
    <Fragment>
      <Button type="primary" onClick={showModal}>
        新增
      </Button>

      <Modal
        type="edit"
        title="新增类型"
        open={modalOpen}
        onOk={() => {
          form.submit();
        }}
        onCancel={onModalCancel}
        destroyOnClose
        confirmLoading={confirmLoading}
      >
        <AddOrEditModalContent form={form} onFormFinish={onFormFinish} />
      </Modal>
    </Fragment>
  );
};
