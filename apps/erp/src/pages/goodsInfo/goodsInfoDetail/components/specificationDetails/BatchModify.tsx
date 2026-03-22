import type { ReactNode } from 'react';
import { useState } from 'react';
import type { InputNumberProps } from '@slt/base-ui';
import {
  Condition,
  Flex,
  Form,
  FormOutlined,
  InputNumber,
  Popover,
} from '@slt/base-ui';

interface Props {
  title: ReactNode;
  fieldProps?: InputNumberProps;
  disabled?: boolean;
  handleSubmit?: (value: number) => void;
}

export const BatchModify = (props: Props) => {
  const { title, fieldProps, disabled, handleSubmit } = props;

  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setOpen(newOpen);
      setTimeout(() => {
        const value = form.getFieldValue('value');

        if (typeof value === 'number') {
          if (fieldProps?.max) {
            handleSubmit?.(value);
          } else {
            handleSubmit?.(value);
          }
        }
      }, 100);
    }
  };

  const content = (
    <Form enableUnsavedWarning={false} autoFocusField colon={false} form={form}>
      <Form.Item className="m-0" label="批量设置" name="value">
        <InputNumber
          className="w-[100px]"
          placeholder="请输入，回车保存"
          onPressEnter={() => {
            handleOpenChange(false);
          }}
          {...fieldProps}
        />
      </Form.Item>
    </Form>
  );

  return (
    <Popover
      open={open}
      trigger="click"
      placement="top"
      content={content}
      onOpenChange={handleOpenChange}
    >
      <Flex
        className="w-full"
        justify="space-between"
        align="center"
        onClick={(e) => e.stopPropagation()}
      >
        {title}
        <Condition visible={!disabled}>
          <FormOutlined
            className="cursor-pointer"
            onClick={() => setOpen(true)}
          />
        </Condition>
      </Flex>
    </Popover>
  );
};
