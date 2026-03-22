import type { ReactNode } from 'react';
import { useState } from 'react';
import {
  Condition,
  Flex,
  Form,
  FormOutlined,
  Popover,
  Radio,
} from '@slt/base-ui';

interface Props {
  title: ReactNode;
  disabled?: boolean;
  handleSubmit?: (value: string) => void;
}

export const BatchModifyStockSync = (props: Props) => {
  const { title, disabled, handleSubmit } = props;

  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setOpen(newOpen);
      setTimeout(() => {
        const value = form.getFieldValue('value');
        handleSubmit?.(value);
        form.setFieldValue('value', undefined);
      }, 100);
    }
  };

  const content = (
    <Form enableUnsavedWarning={false} autoFocusField colon={false} form={form}>
      <Form.Item className="m-0" label="批量设置" name="value">
        <Radio.Group
          options={[
            {
              label: '全选',
              value: 'all',
            },
            {
              label: '全不选',
              value: 'none',
            },
            {
              label: '反选',
              value: 'reverse',
            },
          ]}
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
