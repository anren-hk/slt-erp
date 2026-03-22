import { Form, Select, Typography } from '@slt/base-ui';

interface Props {
  name: string[];
  data: string[];
}

export const AfterUnitItem = (props: Props) => {
  const { name, data } = props;

  return (
    <Form.Item name={name} initialValue={data[0]} noStyle>
      {data.length > 1 ? (
        <Select
          style={{ minWidth: 80 }}
          options={data.map((item) => ({ label: item, value: item }))}
        />
      ) : (
        <Typography.Text>{data[0]}</Typography.Text>
      )}
    </Form.Item>
  );
};
