import { Form, Input, Switch } from '@slt/base-ui';
import type { PlatformPullBillConfig } from '../constants';

interface FormItemRendererProps {
  config: PlatformPullBillConfig;
}

const SwitchForm = ({
  checked,
  onChange,
  description,
}: {
  checked?: boolean;
  onChange?: (value: boolean) => void;
  description: string;
}) => {
  return (
    <>
      <Switch checked={checked} onChange={onChange} />
      <span className="ml-xs">{description}</span>
    </>
  );
};

export const FormItemRenderer = ({ config }: FormItemRendererProps) => {
  if (config.isSwitchType) {
    return (
      <Form.Item label="" name={config.fieldName} valuePropName="checked">
        <SwitchForm description={config.switchLabel || ''} />
      </Form.Item>
    );
  }

  if (config.fieldName && config.label) {
    return (
      <Form.Item
        label={config.label}
        name={config.fieldName}
        rules={[{ required: true, message: config.validationMessage }]}
      >
        <Input placeholder={config.placeholder} />
      </Form.Item>
    );
  }

  return null;
};
