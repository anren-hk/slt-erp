import { Form, message, Modal, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { NetQueryDataType } from '@slt/net-query';
import { useMutation } from '@slt/net-query';
import { basicGoodsSpuTypeSelect, basicTagSelect } from '@slt/services';
import { Fragment, useCallback, useState } from 'react';
import { AddOrEditModalContent } from './AddOrEditModalContent';
import type { AddOrEditModalFormData } from './types';

type Props = {
  record: CommonRecord;
  reload: () => Promise<void>;
  mutateGoodsSpuTypeSave: (data: {
    id?: number;
    name: string;
  }) => Promise<NetQueryDataType<boolean>>;
};

export const EditModal = (props: Props) => {
  const { record, reload, mutateGoodsSpuTypeSave } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const [form] = Form.useForm<AddOrEditModalFormData>();

  const { mutate: mutateGoodsSpuTypeSelect } = useMutation(
    basicGoodsSpuTypeSelect,
  );

  const echoData = useCallback(async () => {
    const { success, data } = await mutateGoodsSpuTypeSelect({ id: record.id });
    if (success && data) {
      const { name } = data ?? {};
      form.setFieldsValue({ name });
    }
  }, [form, mutateGoodsSpuTypeSelect, record.id]);

  const showModal = useCallback(async () => {
    setModalOpen(true);

    setFormLoading(true);
    await echoData();
    setFormLoading(false);
  }, [echoData]);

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
      const { data } = await mutateGoodsSpuTypeSave({
        name,
        id: record.id,
      });
      if (data) {
        message.success('编辑成功');
        reload();
        closeModal();
      }
    },
    [closeModal, mutateGoodsSpuTypeSave, record.id, reload],
  );

  return (
    <Fragment>
      <Typography.Link onClick={showModal}>编辑</Typography.Link>

      <Modal
        type="edit"
        title="编辑类型"
        open={modalOpen}
        onOk={() => {
          form.submit();
        }}
        onCancel={onModalCancel}
        destroyOnClose
      >
        <AddOrEditModalContent form={form} onFormFinish={onFormFinish} />
      </Modal>
    </Fragment>
  );
};
