import { Form, Input, Modal, type ModalProps } from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { net } from '@slt/net';
import { merchantRelationInfoSet } from '@slt/services';

type EditContactModalValue = {
  contact?: string;
  mobile?: string;
};

type EditContactModalProps = {
  type?: 'edit' | 'add';
  value?: EditContactModalValue;
  onChange?: (value: EditContactModalValue) => void;
  trigger?: JSX.Element;
  maskArea?: ModalProps['maskArea'];
};

export const EditContactModal = (props: EditContactModalProps) => {
  const { type = 'edit', trigger, maskArea } = props;
  const [form] = Form.useForm<EditContactModalValue>();

  const onBeforeTrigger = () => {
    form.setFieldsValue(props.value ?? {});
    return true;
  };

  const onOk = async (cb: () => void) => {
    const values = await form.validateFields();

    if (type === 'edit') {
      const response = await net.fetch(
        merchantRelationInfoSet({
          contact: values.contact ?? '',
          mobile: values.mobile ?? '',
        }),
      );
      if (response.success) {
        props.onChange?.(values);
        cb();
      } else {
        cb();
      }
    }

    // props.onChange?.(values);
    // cb();
  };

  return (
    <Modal
      title={type === 'edit' ? '编辑联系人' : '添加联系人'}
      type="edit"
      onBeforeTrigger={onBeforeTrigger}
      onOk={onOk}
      trigger={trigger}
      maskArea={maskArea}
    >
      <Form
        enableUnsavedWarning={false}
        autoFocusField
        form={form}
        labelWidth={68}
      >
        <Form.Item
          name="contact"
          label="联系人"
          rules={[{ required: true, message: '请输入联系人' }]}
        >
          <Input showCount maxLength={20} placeholder="请输入联系人" />
        </Form.Item>
        <Form.Item
          name="mobile"
          label="联系电话"
          rules={[
            { required: true, message: '请输入联系电话' },
            { pattern: mobileRegexp, message: '请输入正确的联系电话' },
          ]}
        >
          <Input placeholder="请输入联系电话" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
