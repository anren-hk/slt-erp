import { type ValidateError } from 'async-validator';
import type { EditableTableRef, FormRule } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
export type EditableTableValidatorRulesProps = {
  editableTableRef: React.RefObject<EditableTableRef>;
  /**是否需要校验
   * @default true
   */
  isValidate?: boolean;
  /**是否开启虚拟列表
   * @default true
   */
  virtual?: boolean;
  /**表格数据为空时提示信息 */
  emptyMsg?: string;
  /**
   * 是否校验表格数据是否为空
   * @default true
   */
  isValidateTableEmpty?: boolean;
  /**其他Rules */
  extraRules?: FormRule[];
  /**校验触发时机
   * @default onSubmit
   */
  validateTrigger?: string | string[];
  /**
   * 表格数据是否有children
   * @default false
   */
  hasChildren?: boolean;
};

export type ValidateResult = {
  rowNo?: number;
  errors?: ValidateError[] | null;
};

export type AsyncValidatorProps = Pick<
  EditableTableValidatorRulesProps,
  'editableTableRef'
> & {
  /**
   * 表格数据是否有children
   */
  hasChildren: boolean;
};
export type DescriptorProps = { [key: string]: FormRule[] };

export type CustomRuleProps = {
  key: string;
  rulesWithRecord: (record: CommonRecord) => void;
};

type FormItemPropsConfig = {
  rules: FormRule[];
  rulesWithRecord: (record: CommonRecord) => FormRule[];
};

export type ColumnsInfoDTO = {
  key: string;
  dataIndex: string;
  rules: FormRule[];
  formItemProps:
    | FormItemPropsConfig
    | ((record?: CommonRecord) => FormItemPropsConfig);
  children?: ColumnsInfoDTO[];
};
