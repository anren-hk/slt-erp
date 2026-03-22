import type { InputRef } from 'antd';
import { Form, Input, Switch } from 'antd';
import type { PropsWithChildren } from 'react';
import { useContext, useEffect, useRef } from 'react';
import { EditableContext } from './context';
import type { SettingDataType } from './type';

interface EditableCellProps<RecordType> {
  title: string;
  editable: boolean;
  type: 'input' | 'switch';
  dataIndex: keyof RecordType;
  record: RecordType;
  handleSave: (record: RecordType, key: string) => void;
}

export const EditableCell = <RecordType,>({
  editable,
  type,
  children,
  dataIndex,
  record,
  handleSave,
  ...restProps
}: PropsWithChildren<EditableCellProps<RecordType>>) => {
  const inputRef = useRef<InputRef>(null);

  const form = useContext(EditableContext);

  useEffect(() => {
    if (dataIndex && form && record) {
      form.setFieldsValue({
        [dataIndex]:
          type === 'switch' ? !!record[dataIndex] : record[dataIndex],
      });
    }
  }, [dataIndex, form, record, type]);

  const save = async () => {
    try {
      const values = (await form?.validateFields()) as RecordType;

      handleSave(
        {
          ...record,
          ...values,
        },
        dataIndex as string,
      );
    } catch {
      //
    }
  };

  let childNode = children;

  if (editable) {
    let disabled = false;

    const {
      disableChangeName = false,
      disableFixed = false,
      disableVisible = false,
    } = (record as SettingDataType).config ?? {};

    const isChild = (record as SettingDataType).isChild;

    if (dataIndex === 'showTitle') {
      disabled = disableChangeName;
    } else if (dataIndex === 'fixed') {
      // 子级不允许操作冻结
      disabled = disableFixed || isChild;
    } else if (dataIndex === 'visible') {
      disabled = disableVisible;
    }

    childNode =
      type === 'input' ? (
        <Form.Item style={{ margin: 0 }} name={dataIndex as string}>
          <Input
            ref={inputRef}
            onPressEnter={save}
            onBlur={save}
            disabled={disabled}
          />
        </Form.Item>
      ) : (
        <Form.Item style={{ margin: 0 }} name={dataIndex as string}>
          <Switch size="small" onChange={save} disabled={disabled} />
        </Form.Item>
      );
  }

  return <td {...restProps}>{childNode}</td>;
};
