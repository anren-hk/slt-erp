import { Button, Modal, Input, message, Form } from '@slt/base-ui';
import { useState, useCallback } from 'react';

type Props = {
  onAdd?: (params: { name: string }) => Promise<boolean>;
  labelName: string;
  inputMaxLength: number;
  reloadTable?: () => void;
};

export const AddModal = (props: Props) => {
  const { onAdd, labelName, inputMaxLength, reloadTable } = props;

  const [form] = Form.useForm();

  const [open, setOpen] = useState(false);

  const [inputValue, setInputValue] = useState('');

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  }, []);

  const onOpen = useCallback(() => {
    setOpen(true);
    form.resetFields();
    setInputValue('');
  }, [form]);

  const onCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const onOk = useCallback(async () => {
    form.validateFields().then(async (values) => {
      if (inputValue.length) {
        const result = await onAdd?.({ name: inputValue });
        if (result) {
          reloadTable?.();
          onCancel();
        }
      } else {
        message.warning('名字不能为空');
      }
    });
  }, [form, onAdd, onCancel, inputValue, reloadTable]);

  return (
    <>
      <Button type="primary" onClick={onOpen}>
        新增
      </Button>
      <Modal
        open={open}
        type="edit"
        title={`新增${labelName}`}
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
