import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Flex, Popover, type InputNumberProps } from 'antd';
import { FormOutlined } from '@ant-design/icons';
import { Form } from '../form/baseForm/BaseForm';
import { InputNumber } from '../input/inputNumber/InputNumber';
import { SysTooltip } from '../sysTooltip/SysTooltip';

interface Props {
  children: ReactNode;
  fieldProps?: InputNumberProps;
  handleSubmit: (value?: number) => void;
  tooltip?: string;
  showBatchInput?: boolean;
  title?: string;
}

/**编辑表格-批量修改 */
export const BatchModify = (props: Props) => {
  const {
    children,
    fieldProps,
    tooltip,
    showBatchInput = true,
    title,
    handleSubmit,
  } = props;

  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<{ value?: number }>();

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);

    if (!newOpen) {
      setTimeout(() => {
        // 保证输入多位小数时获取到的值是经过inputNumber处理过的
        const { value } = form.getFieldsValue();
        handleSubmit(value);
        form.resetFields();
      });
    }
  };

  const content = (
    <Form enableUnsavedWarning={false} autoFocusField colon={false} form={form}>
      <Form.Item className="m-0" label="批量设置" name="value">
        <InputNumber
          className="w-[100px]"
          placeholder="请输入，回车保存"
          {...fieldProps}
          onPressEnter={() => {
            handleOpenChange(false);
          }}
        />
      </Form.Item>
    </Form>
  );

  const newTitle = useMemo(() => {
    if (title) {
      return title;
    }
    return typeof children === 'string' ? children : '';
  }, [children, title]);

  const tooltips = typeof tooltip === 'string' ? { title: tooltip } : tooltip;

  return (
    <Popover
      open={open}
      trigger="click"
      placement="top"
      content={content}
      destroyOnHidden
      onOpenChange={handleOpenChange}
    >
      <Flex
        className="w-full"
        justify="space-between"
        align="center"
        title={newTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <span>
          {children} {/* 显示提示 */}
          {tooltip ? <SysTooltip {...tooltips} /> : null}
        </span>

        {showBatchInput ? (
          <FormOutlined
            className="cursor-pointer"
            onClick={() => setOpen(true)}
          />
        ) : null}
      </Flex>
    </Popover>
  );
};
