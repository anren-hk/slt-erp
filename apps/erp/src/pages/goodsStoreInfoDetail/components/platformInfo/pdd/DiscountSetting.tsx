import { Flex, InputNumber, inputNumberProps, Typography } from '@slt/base-ui';

interface Props {
  value?: any;
  onChange?: (value?: any) => void;
}

export const DiscountSetting = (props: Props) => {
  const { value, onChange } = props;

  return (
    <Flex gap={4}>
      <Typography.Text className="leading-8">满2件</Typography.Text>
      <InputNumber
        className="!w-[100px]"
        placeholder="95表示95折"
        {...inputNumberProps.int}
        value={value}
        onChange={(value) => onChange?.(value)}
      />
      <Typography.Text className="leading-8">折</Typography.Text>
    </Flex>
  );
};
