/* eslint-disable @typescript-eslint/no-explicit-any */
import type { TreeDataNodeWithParents } from '@slt/base-ui';
import {
  findTreePathByValue,
  Form,
  message,
  Modal,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { bossGoodsCategoryBatchQuery } from '@slt/services';
import { Fragment, useCallback, useState } from 'react';
import { AddOrEditModalContent } from './AddOrEditModalContent';
import type { AddOrEditModalFormData } from './types';

type Props = {
  record: CommonRecord;
  treeData: Array<TreeDataNodeWithParents> | undefined;
  reload: () => Promise<void>;
  mutateUpdateCategory: (data: any) => Promise<any>;
};

/**
 * @description 官方类目管理 - 编辑类目
 * @author anye
 * @date 2024-11-04
 */
export const EditModal = (props: Props) => {
  const { record, treeData, reload, mutateUpdateCategory } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const [form] = Form.useForm<AddOrEditModalFormData>();

  const { mutate: mutateQuery } = useMutation(bossGoodsCategoryBatchQuery);

  const echoData = useCallback(async () => {
    const { success, data } = await mutateQuery({ id: record.id });

    if (success && data) {
      const { categoryName, parentId = '-1' } = data;
      const path =
        !!treeData?.length && Number(parentId) > 0
          ? findTreePathByValue({
              targetValue: parentId,
              options: treeData,
              fieldNames: { label: 'title', value: 'key' },
            })?.map((r) => String(r.key))
          : undefined;
      form.setFieldsValue({
        categoryName,
        parentId: path,
      });
    }
  }, [form, mutateQuery, record.id, treeData]);

  const showModal = useCallback(async () => {
    setModalOpen(true);

    setFormLoading(true);
    await echoData();
    setFormLoading(false);
  }, [echoData]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const onModalCancel = useCallback(() => {
    closeModal();
  }, [closeModal]);

  const onFormFinish = useCallback(
    async (values: AddOrEditModalFormData) => {
      const { categoryName, parentId } = values;

      const { success, data } = await mutateUpdateCategory({
        categoryName,
        parentId: parentId?.at(-1) || -1,
        id: record.id,
      });

      if (success && data) {
        message.success('操作成功');
        reload();
        closeModal();
      }
    },
    [closeModal, mutateUpdateCategory, record.id, reload],
  );

  return (
    <Fragment>
      <Typography.Link onClick={showModal}>编辑</Typography.Link>

      <Modal
        title="编辑类目"
        open={modalOpen}
        type="edit"
        onOk={() => {
          form.submit();
        }}
        onCancel={onModalCancel}
        destroyOnClose
      >
        <AddOrEditModalContent
          form={form}
          treeData={treeData}
          loading={formLoading}
          onFormFinish={onFormFinish}
        />
      </Modal>
    </Fragment>
  );
};
