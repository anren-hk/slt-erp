import { Form, Input, Modal } from '@slt/base-ui';
import type { AddOrEditSettleTypeModalProps } from './AddOrEditSettleTypeModal.types';
import { useAddOrEditSettleTypeModal } from './useAddOrEditSettleTypeModal';

/**
 * 新增编辑结算方式
 * @author caomu
 */
export const AddOrEditSettleTypeModal = (
  props: AddOrEditSettleTypeModalProps,
) => {
  const {
    isEdit,
    form,
    loading,
    open,
    handleFinish,
    handleInit,
    handleCancel,
  } = useAddOrEditSettleTypeModal(props);

  return (
    <Modal
      title={`${isEdit ? '编辑' : '新增'}结算方式`}
      type="edit"
      open={open}
      confirmLoading={loading}
      onOk={() => form.submit()}
      onCancel={handleCancel}
      trigger={props.trigger?.(handleInit)}
    >
      <Form
        enableUnsavedWarning={false}
        autoFocusField={false}
        form={form}
        mbSize="small"
        onFinish={handleFinish}
      >
        <Form.Item
          label="结算方式编码"
          name="settleConfigNo"
          rules={[
            {
              required: true,
              whitespace: true,
              message: '请输入结算方式编码',
            },
          ]}
        >
          <Input placeholder="请输入编码，20字内" maxLength={20} />
        </Form.Item>
        <Form.Item
          label="结算方式名称"
          name="settleConfigName"
          rules={[
            {
              required: true,
              whitespace: true,
              message: '请输入结算方式名称',
            },
          ]}
        >
          <Input placeholder="请输入名称，50字内" maxLength={50} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
