import { Flex, Form, InputNumber, Typography } from '@slt/base-ui';
import { maxTotalCreditLimit, minTotalCreditLimit } from '@slt/utils';

interface IProps {
  id?: string;
  value?: number;
  onChange?: (value: number) => void;
}

function CreditLimit(props: IProps) {
  const controlCredit = Form.useWatch('controlCredit');
  const { id, value, onChange } = props;

  const inputChange = (value: number) => {
    onChange?.(value || 0);
  };
  return (
    <Flex id={id} gap={4} align="center">
      <InputNumber
        value={controlCredit ? value : ''}
        min={minTotalCreditLimit}
        max={maxTotalCreditLimit}
        precision={2}
        onChange={(value) => inputChange(value as number)}
        disabled={!controlCredit}
      />
      <Typography.Text type="secondary" className="whitespace-nowrap">
        设置为0则不允许欠款
      </Typography.Text>
    </Flex>
  );
}

export default CreditLimit;
