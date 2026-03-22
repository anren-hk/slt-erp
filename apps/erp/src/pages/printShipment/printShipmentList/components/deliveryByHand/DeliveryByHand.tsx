import { useMemo, type LegacyRef } from 'react';
import {
  Button,
  EditableTable,
  Form,
  Modal,
  type RcTableReference,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { getColumns } from './columns';
import { useDeliveryByHand } from './useDeliveryByHand';

/**手工发货 */
export const DeliveryByHand = () => {
  const {
    form,
    isLoading,
    visible,
    dataSource,
    editableTableRef,
    rules,
    showModal,
    handleCancel,
    handleOk,
    onRowDataChange,
    handleDelete,
  } = useDeliveryByHand();

  const { styles } = useStyles();

  const columns = useMemo(() => {
    return getColumns({ handleDelete });
  }, [handleDelete]);

  return (
    <>
      <Button onClick={showModal} authId="2025">
        手工发货
      </Button>
      <Modal
        type="edit"
        size="xl"
        title="手工发货"
        okText="手工发货"
        open={visible}
        confirmLoading={isLoading}
        destroyOnClose
        wrapClassName={styles.deliveryByHandModal}
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form
          id="deliveryByHandForm"
          name="deliveryByHandForm"
          className="w-full"
          labelWidth={80}
          form={form}
          enableUnsavedWarning={false}
        >
          <Form.Item
            label=""
            name="deliveryByHandList"
            className={styles.form_item_style}
            rules={rules}
          >
            <EditableTable
              rowKey="id"
              id="deliveryByHandList"
              columnsSetting={false}
              resizableHeader
              ref={
                editableTableRef as unknown as
                  | LegacyRef<RcTableReference>
                  | undefined
              }
              columns={columns}
              dataSource={dataSource}
              scroll={{ y: 300 }}
              handleSave={onRowDataChange}
              pagination={false}
              virtual
              showPopoverFormItem
              showIndex
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    deliveryByHandModal: css`
      .${prefixCls}-modal-body {
        padding-top: ${token.paddingSM}px;
      }
    `,
    form_item_style: css`
      .${prefixCls}-col {
        max-width: 100% !important;
      }
    `,
  };
});
