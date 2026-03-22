import { Form, type NewFormInstance } from '@slt/base-ui';
import { useEffect, useMemo, useRef } from 'react';

/**
 * 通过 setFieldsValue 设置数据，无法触发 onChange 事件，所以需要手动触发校验
 */
export const useFieldChange = (
  form: NewFormInstance<any>,
  field: string[],
  onChange: () => void,
) => {
  const values = useRef<string>('');

  const fieldValue = Form.useWatch(field, form);

  const fieldValueStr = useMemo(() => {
    return JSON.stringify(fieldValue);
  }, [fieldValue]);

  useEffect(() => {
    if (values.current !== fieldValueStr) {
      values.current = fieldValueStr;

      onChange();
    }
  }, [fieldValueStr, onChange]);
};
