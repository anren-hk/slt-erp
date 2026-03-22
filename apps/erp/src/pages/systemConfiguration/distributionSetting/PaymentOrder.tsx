import { Flex, Typography } from '@slt/base-ui';

/**
 * 这一期不支持支付设置的修改，所以这里只是展示，不添加form对应的name字段
 */
function PaymentOrder({
  value = ['预付余额', '信用额度'],
}: {
  value?: string[];
  onChange?: (value: string[]) => void;
}) {
  return (
    <Flex vertical>
      <Typography.Text>{value.join(' > ')}</Typography.Text>
    </Flex>
  );
}

export default PaymentOrder;
