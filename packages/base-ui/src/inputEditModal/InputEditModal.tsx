import { message, Modal, type FormItemProps } from 'antd';
import type { ChangeEvent } from 'react';
import { useCallback, useState } from 'react';
import { Form } from '../form/baseForm/BaseForm';
import { useDeepCompareEffect } from 'ahooks';
import { Input } from '../input/trimInput';

type Props = {
  /** title */
  title?: string;
  /** 弹窗是否打开 */
  open: boolean;
  /** 默认回填的值 */
  defaultValue?: string;
  /** input占位符 */
  placeholder?: string;
  formItemProps?: FormItemProps;
  /** 新建标签最大字数 */
  maxLabelLength?: number;
  /** 关闭弹窗 */
  onCloseModal?: () => void;
  /** 点击确认 */
  onConfirmModal?: (value: string) => void;
};

/** 单Input输入框弹窗 */
export const InputEditModal = (props: Props) => {
  const {
    title = '编辑',
    defaultValue,
    placeholder = '请输入',
    maxLabelLength,
    formItemProps,
    onCloseModal,
    onConfirmModal,
    ...rest
  } = props;

  const { open } = rest;

  const [value, setValue] = useState<string | undefined>(defaultValue);

  const [form] = Form.useForm();

  useDeepCompareEffect(() => {
    if (open) {
      setValue(defaultValue);
      form.setFieldValue(formItemProps?.name, defaultValue);
    }
  }, [open, defaultValue, form, formItemProps]);

  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setValue(event.target.value);
      form.setFieldValue(formItemProps?.name, event.target.value);
    },
    [form, formItemProps],
  );

  const onCancel = useCallback(() => {
    onCloseModal?.();
  }, [onCloseModal]);

  const onOk = useCallback(() => {
    void form.validateFields().then((values) => {
      if (value?.length) {
        onConfirmModal?.(value);
      } else {
        message.warning('值不能为空');
      }
    });
  }, [onConfirmModal, value, form]);

  return (
    <Modal
      title={title}
      destroyOnClose
      onCancel={onCancel}
      onOk={onOk}
      {...rest}
    >
      <Form enableUnsavedWarning={false} form={form}>
        <Form.Item {...formItemProps}>
          <Input
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            maxLength={maxLabelLength}
            showCount={Boolean(maxLabelLength)}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
