import { Button, Form, message, Modal } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type { BasicTagSaveParams, BasicTagType } from '@slt/services';

import { Fragment, useCallback, useState } from 'react';
import { AddOrEditModalContent } from './AddOrEditModalContent';
import type { AddOrEditModalFormData } from './types';

type Props = {
  tagType: BasicTagType;
  reload: () => Promise<void>;
  mutateTagSave: (
    params: BasicTagSaveParams,
  ) => Promise<NetQueryDataType<boolean>>;
};

export const AddModal = (props: Props) => {
  const { tagType, reload, mutateTagSave } = props;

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
      const { tagName } = values;

      setConfirmLoading(true);
      const { data } = await mutateTagSave({ tagName, tagType });
      setConfirmLoading(false);

      if (data) {
        message.success('新增成功');
        reload();
        closeModal();
      }
    },
    [closeModal, mutateTagSave, reload, tagType],
  );

  return (
    <Fragment>
      <Button type="primary" onClick={showModal}>
        新增
      </Button>

      <Modal
        type="edit"
        title="新增标签"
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
