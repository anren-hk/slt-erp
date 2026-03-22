import { Form, Select, Typography } from '@slt/base-ui';

interface Props {
  name: Array<string | number>;
  data: { unitPropValueId: string; unitPropValueName: string }[];
}

export const AfterUnitItem = (props: Props) => {
  const { name, data } = props;

  return (
    <Form.Item
      name={name}
      initialValue={{
        value: data[0].unitPropValueId,
        label: data[0].unitPropValueName,
      }}
      noStyle
    >
      {data.length > 1 ? (
        <Select
          labelInValue
          style={{ minWidth: 80 }}
          options={data.map((item) => ({
            label: item.unitPropValueName,
            value: item.unitPropValueId,
          }))}
        />
      ) : (
        <Typography.Text>{data[0].unitPropValueName}</Typography.Text>
      )}
    </Form.Item>
  );
};
