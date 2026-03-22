import { Flex, Form, Switch, Typography } from '@slt/base-ui';

interface IProps {
  id?: string;
  value?: boolean;
  onChange?: (value: boolean) => void;
}

function ControlCreditLimit(props: IProps) {
  const { id, value, onChange } = props;
  const form = Form.useFormInstance();

  const inputChange = (value: boolean) => {
    // NOTE: 在编辑中，如果关闭控制信用额度，总信用额度全都需要保留初始的值，就使用下面的
    // if (!value) {
    //   form.resetFields(['totalCreditLimit']);
    // } else {
    //   form.setFieldValue('totalCreditLimit', 0);
    // }
    form.setFieldValue('totalCreditLimit', 0);

    onChange?.(value || false);
  };
  return (
    <Flex id={id} gap={4} align="center">
      <Switch value={value} onChange={(checked) => inputChange(checked)} />
      <Typography.Text type="secondary" className="whitespace-nowrap">
        默认不控制信用额度，客户可最大程度欠款（系统默认为9999999999）
      </Typography.Text>
    </Flex>
  );
}

export default ControlCreditLimit;
