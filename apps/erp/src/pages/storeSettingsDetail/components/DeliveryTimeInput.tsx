import {
  Flex,
  Form,
  InputNumber,
  inputNumberProps,
  Typography,
} from '@slt/base-ui';

interface Props {
  name: string;
  value?: number;
  onChange?: (value: string | number | null) => void;
}

export const DeliveryTimeInput = (props: Props) => {
  const { name, value, onChange } = props;

  return (
    <Flex gap={4}>
      <Form.Item
        label="发货时间天数"
        name={name}
        rules={[{ required: true, message: '请输入发货时间天数' }]}
        initialValue={3}
      >
        <InputNumber
          min={3}
          max={30}
          {...inputNumberProps.int}
          value={value}
          onChange={onChange}
        />
      </Form.Item>
      <Typography.Text className="leading-8">天</Typography.Text>
    </Flex>
  );
};
