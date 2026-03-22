import { Form, message, Modal, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  bmsContentZoneBossGetById,
  bmsContentZoneBossUpdate,
  type BmsContentZoneBossPageVO,
} from '@slt/services';
import { Fragment, useCallback, useState } from 'react';
import type { ContentZoneAddOrEditFormData } from '../types';
import { AddOrEditView } from './AddOrEditView';
import { formatFormData, formatQueryParams } from './utils';

type Props = {
  record: BmsContentZoneBossPageVO;
  reload: () => Promise<void>;
};

/**
 * @description 内容专区 - 编辑弹窗
 * @author anye
 * @date 2024-12-16
 */
export const EditModal = (props: Props) => {
  const { record, reload } = props;
  const { id } = record;

  const [modalOpen, setModalOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form] = Form.useForm<ContentZoneAddOrEditFormData>();

  const { mutate: mutateContentZoneGetById } = useMutation(
    bmsContentZoneBossGetById,
  );

  const { mutate: mutateContentZoneUpdate } = useMutation(
    bmsContentZoneBossUpdate,
  );

  const echoData = useCallback(async () => {
    const { data } = await mutateContentZoneGetById(id);

    if (data) {
      form.setFieldsValue(formatFormData(data));
    }
  }, [form, id, mutateContentZoneGetById]);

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

  const onFormFinish = useCallback(
    async (values: ContentZoneAddOrEditFormData) => {
      setConfirmLoading(true);
      const { data } = await mutateContentZoneUpdate(
        formatQueryParams(values, id),
      );
      setConfirmLoading(false);

      if (data) {
        message.success('保存成功');
        reload();
        closeModal();
      }
    },
    [closeModal, id, mutateContentZoneUpdate, reload],
  );

  return (
    <Fragment>
      <Typography.Link onClick={showModal}>编辑</Typography.Link>

      <Modal
        title="编辑专区信息"
        type="edit"
        size="m"
        open={modalOpen}
        destroyOnClose
        okText="保存"
        confirmLoading={confirmLoading}
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
      >
        <AddOrEditView
          type="edit"
          form={form}
          formLoading={formLoading}
          onFormFinish={onFormFinish}
        />
      </Modal>
    </Fragment>
  );
};
