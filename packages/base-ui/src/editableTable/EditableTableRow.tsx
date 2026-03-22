import React, { forwardRef } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import { Form } from 'antd';
import { useCallback, useEffect, useMemo } from 'react';
import type { EditableTableRowContext } from './contexts';
import { EditableTableRowContextProvider } from './contexts';
import type { EditableTableRowProps } from './types';

/**
 * @description 可编辑表格 - 行组件
 * @author anye
 * @date 2024-10-29
 */
export const EditableTableRow = forwardRef<
  HTMLTableRowElement,
  EditableTableRowProps<CommonRecord>
>((props, ref) => {
  const {
    record,
    handleSave,
    formRegister,
    showFormItem = true,
    onFieldChange,
    ...restProps
  } = props;

  const [form] = Form.useForm();
  const onValuesChange = useCallback(
    (changedValues: any, values: any) => {
      handleSave?.({ ...record, ...values }, changedValues);
      if (onFieldChange && changedValues) {
        Object.entries(changedValues).forEach(([fieldName, value]) => {
          onFieldChange(fieldName, value, record);
        });
      }
    },
    [handleSave, record, onFieldChange],
  );

  const contextValue = useMemo(
    () => ({ form, showFormItem, onFieldChange }),
    [form, showFormItem, onFieldChange],
  );

  useEffect(() => {
    if (formRegister) {
      formRegister.onRegister(form);
      return () => formRegister.onUnregister(form);
    }
  }, [form, formRegister]);

  return (
    <Form form={form} component={false} onValuesChange={onValuesChange}>
      <EditableTableRowContextProvider value={contextValue}>
        <tr ref={ref} {...restProps} />
      </EditableTableRowContextProvider>
    </Form>
  );
});
