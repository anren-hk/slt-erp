import { Flex, InputNumber, Typography } from '@slt/base-ui';

interface Props {
  value?: any;
  onChange?: (value?: any) => void;
}

export const OrderSetting = (props: Props) => {
  const { value, onChange } = props;

  return (
    <Flex gap={4}>
      <Typography.Text className="leading-8">拼单要求</Typography.Text>
      <InputNumber value={value} onChange={(value) => onChange?.(value)} />
      <Typography.Text className="leading-8">人</Typography.Text>
    </Flex>
  );
};
