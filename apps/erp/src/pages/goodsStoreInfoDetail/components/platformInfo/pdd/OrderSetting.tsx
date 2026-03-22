import { Flex, InputNumber, Typography } from '@slt/base-ui';

interface Props {
  value?: any;
  onChange?: (value?: any) => void;
}

export const OrderSetting = (props: Props) => {
  const { value, onChange } = props;

  return (
    <Flex gap={4}>
      <Typography.Text className="leading-8">拼单人数</Typography.Text>
      <InputNumber
        className="!w-[100px]"
        disabled
        value={value}
        onChange={(value) => onChange?.(value)}
      />
      <Typography.Text className="leading-8">人</Typography.Text>
    </Flex>
  );
};
