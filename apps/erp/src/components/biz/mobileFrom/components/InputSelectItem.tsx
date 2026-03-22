import { Typography } from '@slt/base-ui';
import { Form, Picker } from 'antd-mobile';
import type { PickerValue } from 'antd-mobile/es/components/picker';
import { useState, type ReactNode } from 'react';

type PickerColumnItem = {
  label: ReactNode | string;
  value: string | number;
  key?: string | number;
};

type InputSelectItemProps = {
  label?: string | ReactNode;
  name?: string;
  defaultValue?: (string | number)[];
  options: PickerColumnItem[];
  onChange?: (value: string[]) => void;
};

/** 移动端select组件 */
export const InputSelectItem = (props: InputSelectItemProps) => {
  const { label, name, defaultValue, options = [], onChange } = props;

  const [pickerVisible, setPickerVisible] = useState(false);

  const handleConfirm = (value: PickerValue[]) => {
    onChange?.(value as string[]);
  };

  return (
    <Form.Item noStyle shouldUpdate>
      {() => (
        <Form.Item
          name={name}
          label={label}
          trigger="onConfirm"
          onClick={() => {
            setPickerVisible(true);
          }}
        >
          <Picker
            columns={[options]}
            visible={pickerVisible}
            onClose={() => {
              setPickerVisible(false);
            }}
            onConfirm={handleConfirm}
          >
            {(value) => {
              if (value.length > 0) {
                return (
                  <Typography.Text>
                    {value[0]?.label || value[0]?.key}
                  </Typography.Text>
                );
              }
              if (defaultValue) {
                const item = options.find(
                  (item) => item.value === defaultValue[0],
                );
                return (
                  <Typography.Text>{item?.label || item?.key}</Typography.Text>
                );
              }
              return (
                <Typography.Text className="text-disabled">
                  请选择
                </Typography.Text>
              );
            }}
          </Picker>
        </Form.Item>
      )}
    </Form.Item>
  );
};
