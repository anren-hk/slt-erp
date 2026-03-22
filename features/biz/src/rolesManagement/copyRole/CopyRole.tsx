import { Form, Input, Modal } from '@slt/base-ui';
import { useCallback } from 'react';

export const CopyRole = (props: any) => {
  const { currentRole, onOk, modalRef } = props;

  const [form] = Form.useForm();

  const handleCancel = () => {
    form.resetFields();
  };

  const handleOk = useCallback(
    async (cb) => {
      const res = await form.validateFields();
      return onOk({
        roleId: currentRole.key,
        roleName: res.roleName,
      }).then((res) => {
        if (res.success) {
          form.resetFields();
          cb();
        }
      });
    },
    [currentRole, form, onOk],
  );

  return (
    <Modal
      ref={modalRef}
      type="edit"
      title="复制角色"
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Form enableUnsavedWarning={false} form={form}>
        <Form.Item
          name="roleName"
          label="角色名称"
          rules={[{ required: true }]}
        >
          <Input maxLength={20} showCount placeholder="请输入角色名称" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
