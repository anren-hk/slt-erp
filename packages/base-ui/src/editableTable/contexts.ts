import type { CommonRecord } from '@slt/base-utils';
import { createCtx } from '@slt/utils';
import type { FormInstance } from 'antd';

/** 可编辑表格单行context */
export type EditableTableRowContext = {
  form: FormInstance<CommonRecord> | null;
  showFormItem: boolean;
  onFieldChange?: (fieldName: string, value: any, record: CommonRecord) => void;
};

const [useEditableTableRowContext, EditableTableRowContextProvider] =
  createCtx<EditableTableRowContext>({ form: null, showFormItem: true });

export { EditableTableRowContextProvider, useEditableTableRowContext };
