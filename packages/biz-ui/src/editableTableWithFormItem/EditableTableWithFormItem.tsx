import {
  EditableTable,
  Form,
  type EditableTableProps,
  type FormItemProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useEditableTableValidatorRules } from '../hooks/editableTableValidator/useEditableTableValidatorRules';
import type { EditableTableValidatorRulesProps } from '../hooks/editableTableValidator/type';

type EditableTableWithFormItemProps<T extends CommonRecord> = {
  /**Form.Item参数 */
  formItemAttr: FormItemProps;
  /**EditableTable参数 */
  editableTableAttr: EditableTableProps<T>;
  /**useEditableTableValidatorRules参数 */
  validatorRulesAttr: EditableTableValidatorRulesProps;
  children?: React.ReactNode;
};

/**带表单校验的EditableTable
 * 会在列表左下角给出最近一行错误信息提示
 * */
export const EditableTableWithFormItem = <T extends CommonRecord>(
  props: EditableTableWithFormItemProps<T>,
) => {
  const { formItemAttr, editableTableAttr, validatorRulesAttr, children } =
    props;
  const { rules = [] } = formItemAttr || {};
  const { virtual } = editableTableAttr || {};

  const { rules: customRules } = useEditableTableValidatorRules({
    virtual,
    ...(validatorRulesAttr || {}),
  });

  return (
    <Form.Item
      label=""
      validateFirst
      {...formItemAttr}
      rules={[...customRules, ...rules]}
    >
      {children}
      <EditableTable {...editableTableAttr} />
    </Form.Item>
  );
};
