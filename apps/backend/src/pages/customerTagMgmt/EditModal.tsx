import { Form, message, Modal, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { NetQueryDataType } from '@slt/net-query';
import { useMutation } from '@slt/net-query';
import type { BasicTagSaveParams, BasicTagType } from '@slt/services';
import { basicTagSelect } from '@slt/services';
import { Fragment, useCallback, useState } from 'react';
import { AddOrEditModalContent } from './AddOrEditModalContent';
import type { AddOrEditModalFormData } from './types';

type Props = {
  record: CommonRecord;
  tagType: BasicTagType;
  reload: () => Promise<void>;
  mutateTagSave: (
    params: BasicTagSaveParams,
  ) => Promise<NetQueryDataType<boolean>>;
};

export const EditModal = (props: Props) => {
  const { record, tagType, reload, mutateTagSave } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const [form] = Form.useForm<AddOrEditModalFormData>();

  const { mutate: mutateTagSelect } = useMutation(basicTagSelect);

  const echoData = useCallback(async () => {
    const { success, data } = await mutateTagSelect({ id: record.id });
    if (success && data) {
      const { tagName } = data ?? {};
      form.setFieldsValue({ tagName });
    }
  }, [form, mutateTagSelect, record.id]);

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
      const { tagName } = values;
      const { data } = await mutateTagSave({
        tagName,
        tagType,
        id: record.id,
      });
      if (data) {
        message.success('编辑成功');
        reload();
        closeModal();
      }
    },
    [closeModal, mutateTagSave, record.id, reload, tagType],
  );

  return (
    <Fragment>
      <Typography.Link onClick={showModal}>编辑</Typography.Link>

      <Modal
        type="edit"
        title="编辑标签"
        open={modalOpen}
        onOk={() => {
          form.submit();
        }}
        onCancel={onModalCancel}
        destroyOnClose
      >
        <AddOrEditModalContent
          form={form}
          loading={formLoading}
          onFormFinish={onFormFinish}
        />
      </Modal>
    </Fragment>
  );
};
