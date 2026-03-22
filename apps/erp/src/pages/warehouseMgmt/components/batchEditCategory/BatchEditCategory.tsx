import { useCallback, useState } from 'react';
import { Form, Modal, msgSuccess, msgWarn, Typography } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicWarehouseBatchModifyCategory,
  type ResponseBasicWarehousePageList,
} from '@slt/services';
import { MerchantCreateCategorySelect } from '@/components/biz/appConfigForm/formComponents/MerchantCreateCategorySelect';
import { CategoryTreeTypeEnum } from '@/constants/common';

type Props = {
  tableRef: React.RefObject<BizTableRef<ResponseBasicWarehousePageList>>;
};

/**批量修改分类 */
export const BatchEditCategory = (props: Props) => {
  const { tableRef } = props;
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<{ category: { label: string; value: string } }>();

  const { mutate: batchModifyCategory, isMutating: loading } = useMutation(
    basicWarehouseBatchModifyCategory,
  );

  const showModal = useCallback(() => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (selectedRowKeys?.length) {
      setVisible(true);
    } else {
      msgWarn('请先勾选仓库');
    }
  }, [tableRef]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const { category } = values;
      const selectedRowKeys = tableRef.current?.getSelectedRows()
        .selectedRowKeys as string[];
      const params = {
        ids: selectedRowKeys,
        categoryId: category?.value,
      };
      const res = await batchModifyCategory(params);
      if (res.success) {
        msgSuccess('修改成功');
        tableRef.current?.reload();
        handleCancel();
      }
    });
  }, [batchModifyCategory, form, handleCancel, tableRef]);

  return (
    <>
      <Typography.Link onClick={showModal}>修改分类</Typography.Link>
      <Modal
        open={visible}
        title="修改分类"
        type="edit"
        size="s"
        destroyOnClose
        confirmLoading={loading}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form form={form} id="1758764761" enableUnsavedWarning={false}>
          <Form.Item
            label="仓库分类"
            name="category"
            rules={[{ required: true, message: '请选择仓库分类' }]}
          >
            <MerchantCreateCategorySelect
              type={CategoryTreeTypeEnum.Warehouse}
              title="仓库分类"
              maxLabelLength={20}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
