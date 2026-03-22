import {
  Flex,
  Form,
  InputNumber,
  inputNumberProps,
  Typography,
} from '@slt/base-ui';

export const PurchaseLimitSetting = () => {
  return (
    <Flex gap={4}>
      <Flex>
        <Form.Item required label=" " className="mb-0 mr-[-6px]" />
        <Typography.Text className="leading-8">每人每天限购</Typography.Text>
      </Flex>
      <Form.Item
        name="limitCount"
        className="mb-0"
        rules={[{ required: true, message: '限购数量必填' }]}
      >
        <InputNumber {...inputNumberProps.int} min={1} max={1000000} />
      </Form.Item>
      <Typography.Text className="leading-8">件</Typography.Text>
    </Flex>
  );
};
