import { Form, message, Switch } from '@slt/base-ui';

interface Props {
  value?: boolean;
  onChange?: (value: boolean) => void;
}

export const EnableSwitch = ({ value, onChange }: Props) => {
  const form = Form.useFormInstance();

  const ownerNo = Form.useWatch('ownerNo', form);
  const warehouseNo = Form.useWatch('warehouseNo', form);

  const handleChange = (checked: boolean) => {
    if (checked) {
      if (!ownerNo?.trim() || !warehouseNo?.trim()) {
        message.error('启用时货主编码和仓库编码不能为空');

        onChange?.(false);
        return;
      }
    }

    onChange?.(checked);
  };

  return <Switch checked={value} onChange={handleChange} />;
};
