import { Flex, InputNumber, inputNumberProps, Typography } from '@slt/base-ui';

export const FixedPriceInput = ({
  value,
  onChange,
}: {
  value?: any;
  onChange?: (value: any) => void;
}) => {
  return (
    <Flex gap={4}>
      <InputNumber
        {...inputNumberProps.price}
        className="!w-[120px]"
        value={value}
        onChange={onChange}
      />
      <Typography.Text className="leading-8">元</Typography.Text>
    </Flex>
  );
};
