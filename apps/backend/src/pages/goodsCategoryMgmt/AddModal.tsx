/* eslint-disable @typescript-eslint/no-explicit-any */
import type { TreeDataNodeWithParents } from '@slt/base-ui';
import { Button, Form, message, Modal } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import { OfficialGoodsType } from '@slt/services';
import { Fragment, useCallback, useState } from 'react';
import { AddOrEditModalContent } from './AddOrEditModalContent';
import type { AddOrEditModalFormData } from './types';

type Props = {
  treeData: Array<TreeDataNodeWithParents> | undefined;
  mutateCreateCategory: (data: any) => Promise<NetQueryDataType<any>>;
  reload: () => Promise<void>;
};

/**
 * @description 官方类目管理 - 新增类目
 * @author anye
 * @date 2024-11-04
 */
export const AddModal = (props: Props) => {
  const { treeData, mutateCreateCategory, reload } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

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
      const { categoryName, parentId } = values;

      setSubmitLoading(true);
      const { success } = await mutateCreateCategory({
        /* TODO: anye - 根据Tab传参 */
        goodsTypeId: OfficialGoodsType['图书'],
        categoryName,
        parentId: parentId?.at(-1),
      });
      setSubmitLoading(false);

      if (success) {
        message.success('操作成功');
        reload();
        closeModal();
      }
    },
    [closeModal, mutateCreateCategory, reload],
  );

  return (
    <Fragment>
      <Button type="primary" onClick={showModal}>
        新增
      </Button>

      <Modal
        title="新增类目"
        open={modalOpen}
        type="edit"
        onOk={() => {
          form.submit();
        }}
        onCancel={onModalCancel}
        destroyOnClose
        confirmLoading={submitLoading}
      >
        <AddOrEditModalContent
          form={form}
          treeData={treeData}
          onFormFinish={onFormFinish}
        />
      </Modal>
    </Fragment>
  );
};
