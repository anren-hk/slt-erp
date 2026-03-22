import { Form, Select, Typography } from '@slt/base-ui';

interface Props {
  name: Array<string | number>;
  data: { label: string; value: string }[];
}

export const AfterUnitItem = (props: Props) => {
  const { name, data } = props;

  return (
    <Form.Item name={name} initialValue={data[0].value} noStyle>
      {data.length > 1 ? (
        <Select style={{ minWidth: 80 }} options={data} />
      ) : (
        <Typography.Text>{data[0].label}</Typography.Text>
      )}
    </Form.Item>
  );
};
