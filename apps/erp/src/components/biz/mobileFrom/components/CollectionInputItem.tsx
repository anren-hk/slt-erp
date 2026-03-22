import { Form, Input } from 'antd-mobile';
import { useMemo } from 'react';
import { useMobileFormContext } from '../FormContext';
import { InputSelectItem } from './InputSelectItem';

type BillNoTypeInputItemProps = {
  pickerColumns: {
    label: React.ReactNode;
    value: string | number;
  }[];
};

export const CollectionInputItem = (props: BillNoTypeInputItemProps) => {
  const { pickerColumns } = props;
  const { form } = useMobileFormContext();

  const labelSelectName = pickerColumns[0].value + 'LabelName';

  const labelSelectValue = Form.useWatch(labelSelectName, form);

  const labelSelectItem = useMemo(() => {
    return pickerColumns.find(
      (column) =>
        column.value === (labelSelectValue?.[0] ?? pickerColumns[0].value),
    );
  }, [labelSelectValue, pickerColumns]);

  return (
    <>
      <InputSelectItem
        name={labelSelectName}
        options={pickerColumns}
        defaultValue={[pickerColumns[0].value]}
      />
      <Form.Item name={labelSelectItem?.value}>
        <Input placeholder={`请输入${labelSelectItem?.label}`} />
      </Form.Item>
    </>
  );
};
