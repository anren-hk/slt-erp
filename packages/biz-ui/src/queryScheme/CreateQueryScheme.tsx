import { useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Form, Input, Modal, msgWarn, TypographyV2 } from '@slt/base-ui';
import type { CreateSchemeRef, CreateSchemeFormValues } from './types';
import { useQuerySchemeContext } from './hooks/useQuerySchemeContext';

/**生成查询方案 */
export const CreateScheme = forwardRef<CreateSchemeRef>((props, ref) => {
  const { onCheckFormValues, onCreateQueryScheme } = useQuerySchemeContext();

  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm<CreateSchemeFormValues>();

  const showModal = useCallback(() => {
    if (onCheckFormValues()) {
      setVisible(true);
    } else {
      msgWarn('请先设置查询条件');
    }
  }, [onCheckFormValues]);

  const handleCancel = useCallback(() => {
    setVisible(false);
    form.resetFields();
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then((values) => {
      void onCreateQueryScheme(values);
    });
  }, [form, onCreateQueryScheme]);

  useImperativeHandle(
    ref,
    () => ({
      onclose: handleCancel,
    }),
    [handleCancel],
  );

  return (
    <>
      <TypographyV2.Link className="text-sm" onClick={showModal}>
        生成方案
      </TypographyV2.Link>
      <Modal
        type="edit"
        title="生成查询方案"
        size="s"
        destroyOnClose
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form name="1766222115" enableUnsavedWarning={false} form={form}>
          <Form.Item
            label="查询方案名称"
            name="schemeName"
            rules={[
              {
                required: true,
                whitespace: true,
                message: '请输入查询方案名称',
              },
            ]}
          >
            <Input
              placeholder="请输入查询方案名称，10个字符以内"
              maxLength={10}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
});
