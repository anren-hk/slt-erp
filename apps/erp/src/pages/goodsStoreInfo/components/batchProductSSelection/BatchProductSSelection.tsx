import {
  Flex,
  Form,
  Modal,
  msgInfo,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { GoodsCategoryCascader, type BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { defaultEmptySelectMessage } from '@slt/utils';
import { Fragment, useCallback, useState } from 'react';
import { basicDistributionBatchModifyCategory } from '@slt/services';

type EditBaseInfoModalProps = {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
};

export const BatchProductSSelection = <D extends CommonRecord>(
  props: EditBaseInfoModalProps,
) => {
  const { tableRef } = props;
  const { mutate: mutateRequest } = useMutation(
    basicDistributionBatchModifyCategory,
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<D>();

  const showModal = useCallback(() => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys?.length) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }

    setModalOpen(true);
  }, [tableRef]);

  const closeModal = useCallback(() => {
    setModalOpen(false);

    form.resetFields();
  }, [form]);

  const onFormFinish = useCallback(
    async (values: { officialCategoryId: { key: string } }) => {
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys;

      if (selectedRowKeys?.length) {
        const { success } = await mutateRequest({
          categoryId: values?.officialCategoryId?.key,
          ids: selectedRowKeys,
        });

        if (success) {
          msgSuccess('修改成功');
          closeModal();
          tableRef.current?.reload();
        }
      }
    },
    [closeModal, mutateRequest, tableRef],
  );

  return (
    <Fragment>
      <Typography.Text onClick={showModal}>修改选品市场分类</Typography.Text>
      <Modal
        type="edit"
        size="m"
        open={modalOpen}
        title="批量修改选品市场分类"
        onCancel={closeModal}
        okText="保存"
        destroyOnClose
        onOk={() => form.submit()}
      >
        <Flex vertical className="h-full w-full">
          <Form
            className="mt-xl w-full"
            form={form}
            enableUnsavedWarning={false}
            onFinish={onFormFinish}
          >
            <Form.Item
              label="选品市场分类"
              name="officialCategoryId"
              rules={[{ required: true, message: '请选择选品市场分类' }]}
            >
              <GoodsCategoryCascader showSearch />
            </Form.Item>
          </Form>
        </Flex>
      </Modal>
    </Fragment>
  );
};
