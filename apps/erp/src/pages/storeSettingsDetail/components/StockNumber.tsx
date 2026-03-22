import { Flex, Form, InputNumber, Typography } from '@slt/base-ui';

interface Props {
  min?: number;
  max?: number;
  initialValue?: number;
  required?: boolean;
  name: string;
}

export const StockNumber = (props: Props) => {
  const { min, max, initialValue, required, name } = props;

  return (
    <Form.Item
      label="库存数量"
      name={name}
      initialValue={initialValue}
      rules={required ? [{ required: true, message: '请输入库存数量' }] : []}
    >
      <InputNumber
        precision={0}
        step={1}
        min={min}
        max={max}
        className="!w-[105px]"
      />
    </Form.Item>
  );
};
