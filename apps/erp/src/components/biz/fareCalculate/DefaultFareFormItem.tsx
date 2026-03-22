import {
  inputNumberProps,
  priceInputNumberWidth,
  weightInputNumberWidth,
} from '@/constants/fare';
import { Flex, Form, InputNumber, Tag, Typography } from '@slt/base-ui';

interface Props {
  disabled?: boolean;
  mockWeight?: number;
  setMockWeight: (weight: number) => void;
  onMockCalculate: () => void;
}

export const DefaultFareFormItem = (props: Props) => {
  const { disabled, mockWeight, setMockWeight, onMockCalculate } = props;

  const form = Form.useFormInstance();

  // resultAmount 不是表单项，需要通过 preserve 来获取
  const resultAmount = Form.useWatch(['defaultFare', 'resultAmount'], {
    form,
    preserve: true,
  });

  return (
    <Flex align="center" justify="space-between">
      <Flex gap={4}>
        <Form.Item
          name={['defaultFare', 'firstWeight']}
          rules={[{ required: true, message: '值不能为空' }]}
        >
          <InputNumber
            placeholder="请输入"
            {...inputNumberProps.weight}
            disabled={disabled}
            style={{ width: weightInputNumberWidth }}
          />
        </Form.Item>
        <Typography.Text className="leading-8">kg以内，</Typography.Text>
        <Form.Item
          name={['defaultFare', 'firstFare']}
          rules={[{ required: true, message: '值不能为空' }]}
        >
          <InputNumber
            {...inputNumberProps.price}
            disabled={disabled}
            style={{ width: priceInputNumberWidth }}
          />
        </Form.Item>
        <Typography.Text className="leading-8">元，每增加</Typography.Text>
        <Form.Item
          name={['defaultFare', 'renewWeight']}
          rules={[{ required: true, message: '值不能为空' }]}
        >
          <InputNumber
            {...inputNumberProps.weight}
            disabled={disabled}
            style={{ width: weightInputNumberWidth }}
          />
        </Form.Item>
        <Typography.Text className="leading-8">kg，增加运费</Typography.Text>
        <Form.Item
          name={['defaultFare', 'renewFare']}
          rules={[{ required: true, message: '值不能为空' }]}
        >
          <InputNumber
            {...inputNumberProps.price}
            disabled={disabled}
            style={{ width: priceInputNumberWidth }}
          />
        </Form.Item>
        <Typography.Text className="leading-8">元</Typography.Text>
      </Flex>
      <Flex gap={8}>
        <Flex gap={4}>
          {resultAmount ? (
            <Flex align="start" className="ml-base">
              <Tag bordered={false} color="processing" className="leading-8">
                {resultAmount}
              </Tag>
            </Flex>
          ) : null}
          <Typography.Text className="leading-8">输入重量</Typography.Text>
          <Form.Item>
            <InputNumber
              {...inputNumberProps.weight}
              placeholder="请输入"
              style={{ width: weightInputNumberWidth }}
              value={mockWeight}
              disabled={disabled}
              onChange={(value) => {
                setMockWeight(value as number);
              }}
            />
          </Form.Item>
          <Typography.Text className="leading-8">kg</Typography.Text>
        </Flex>
        <Typography.Link
          className="leading-8"
          disabled={disabled}
          onClick={onMockCalculate}
        >
          模拟计算
        </Typography.Link>
      </Flex>
    </Flex>
  );
};
