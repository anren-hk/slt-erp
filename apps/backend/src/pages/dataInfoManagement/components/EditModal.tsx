import { Button, Modal, Input, message, Typography, Form } from '@slt/base-ui';
import { useState, useCallback } from 'react';

type Props = {
  name: string;
  labelName: string;
  inputMaxLength: number;
  id: number;
  onEdit?: (params: { id: number; name: string }) => Promise<boolean>;
  reloadTable?: () => void;
};

export const EditModal = (props: Props) => {
  const { name, id, labelName, inputMaxLength, onEdit, reloadTable } = props;

  const [open, setOpen] = useState(false);

  const [form] = Form.useForm();

  const [inputValue, setInputValue] = useState('');

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  }, []);

  const onOpen = useCallback(() => {
    setOpen(true);
    form.setFieldValue('name', name);
    setInputValue(name);
  }, [name, form]);

  const onCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const onOk = useCallback(async () => {
    form.validateFields().then(async (values) => {
      if (inputValue.length) {
        const result = await onEdit?.({ id, name: inputValue });
        if (result) {
          reloadTable?.();
          onCancel();
        }
      } else {
        message.warning('名字不能为空');
      }
    });
  }, [form, onEdit, onCancel, id, inputValue, reloadTable]);

  return (
    <>
      <Typography.Link onClick={onOpen}>编辑</Typography.Link>
      <Modal
        open={open}
        type="edit"
        title={`编辑${labelName}`}
        onOk={onOk}
        onCancel={onCancel}
      >
        <Form enableUnsavedWarning={false} form={form}>
          <Form.Item
            label={labelName + '名称'}
            name="name"
            rules={[{ required: true }]}
          >
            <Input
              placeholder={`请输入${labelName}，${inputMaxLength}字内`}
              value={inputValue}
              onChange={onChange}
              maxLength={inputMaxLength}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
