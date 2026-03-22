import {
  Flex,
  Form,
  InputNumber,
  inputNumberProps,
  Select,
  Typography,
} from '@slt/base-ui';
import { periodTypeOptions } from './utils';

const options = periodTypeOptions.map((item) => ({
  label: item.label,
  value: item.value,
}));

export const PurchaseLimitSetting = () => {
  return (
    <Flex gap={4}>
      <Flex>
        <Form.Item required label=" " className="mb-0 mr-[-6px]" />
        <Typography.Text className="leading-8">每人</Typography.Text>
      </Flex>
      <Form.Item name="periodType" initialValue={1} className="mb-0">
        <Select options={options} />
      </Form.Item>
      <Typography.Text className="leading-8">限购</Typography.Text>
      <Form.Item
        name="limitedBuyNum"
        rules={[{ required: true, message: '限购数量必填' }]}
        className="mb-0"
      >
        <InputNumber {...inputNumberProps.int} min={1} max={100} />
      </Form.Item>
      <Typography.Text className="leading-8">件</Typography.Text>
    </Flex>
  );
};
