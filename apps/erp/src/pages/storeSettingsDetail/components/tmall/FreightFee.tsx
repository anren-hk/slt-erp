import {
  Flex,
  Form,
  InputNumber,
  inputNumberProps,
  Typography,
} from '@slt/base-ui';

interface Props {
  type: 'setting' | 'rollout';
}

export const FreightFee = (props: Props) => {
  const { type } = props;

  return (
    <Flex vertical className={type === 'rollout' ? 'bg-layout p-sm' : ''}>
      <Form.Item
        label="平邮"
        name="postFee"
        rules={
          type === 'rollout'
            ? [{ required: true, message: '平邮金额必填' }]
            : undefined
        }
      >
        <InputNumber
          className="!w-[160px]"
          {...inputNumberProps.price}
          min={0}
          max={500}
          addonAfter="元"
        />
      </Form.Item>
      <Form.Item
        label="快递"
        name="expressFee"
        rules={
          type === 'rollout'
            ? [{ required: true, message: '快递金额必填' }]
            : undefined
        }
      >
        <InputNumber
          className="!w-[160px]"
          {...inputNumberProps.price}
          min={0}
          max={500}
          addonAfter="元"
        />
      </Form.Item>
      <Flex gap={8}>
        <Form.Item
          label="EMS"
          name="emsFee"
          rules={
            type === 'rollout'
              ? [{ required: true, message: 'EMS金额必填' }]
              : undefined
          }
        >
          <InputNumber
            className="!w-[160px]"
            {...inputNumberProps.price}
            min={0}
            max={500}
            addonAfter="元"
          />
        </Form.Item>
        <Typography.Text type="secondary" className="leading-8">
          EMS填0时，前台将不显示该项
        </Typography.Text>
      </Flex>
    </Flex>
  );
};
