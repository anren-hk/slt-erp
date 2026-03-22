import type { CommonRecord } from '@slt/base-utils';
import type { FormInstance, FormItemProps } from 'antd';
import type { HTMLAttributes, ReactElement, ReactNode, RefObject } from 'react';
import type { FormItemConfigType } from '../form/configForm/ConfigForm.types';
import type { TableColumnType, TableProps } from '../table/types';

/** 需要合计的列配置对象 */
export type SummaryColumnFields = {
  /** 字段名 */
  key: string;
  /** 需要的小数位数，不传默认不保留小数(即为0) */
  needDecimals?: number;
};

export type EditableTableProps<DataType extends CommonRecord> = Omit<
  TableProps<DataType>,
  'columns' | 'dataSource' | 'ref'
> & {
  ref?: RefObject<EditableTableRef>;
  dataSource?: Array<DataType>;
  columns: Array<EditableTableColumnType<DataType>>;
  /** 是否显示序号 */
  showIndex?: boolean;
  /** 保存一条记录 */
  handleSave?: (
    record: DataType | undefined,
    dataSource: Array<DataType> | undefined,
    changed: Partial<DataType> | undefined,
  ) => void;
  /**
   * 表格合计行所需数据格式，支持传入数据和自动计算数据
   * 传入数据:值为对象，对象的key为table需要合计的列所对应的column.key
   * 自动计算数据:值为SummaryColumnFields对象数组
   */
  summaryData?: CommonRecord | SummaryColumnFields[];
  /**
   * 是否开启滚动优化（滚动时不渲染 FormItem 以提高性能）
   * @default false
   */
  enableScrollOptimization?: boolean;
  /**表单校验提示信息以popover形式展示*/
  showPopoverFormItem?: boolean;
  /** 批量修改列表项值 */
  onBatchModify?: (
    key: string,
    value: number,
    newList: Array<DataType>,
  ) => void;
  formatColumns?: (
    columns?: EditableTableColumnType<DataType>[],
  ) => EditableTableColumnType<DataType>[];
  formatDataSource?: (data?: DataType[]) => DataType[];
};

export type EditableTableFormItemProps<DataType extends CommonRecord> =
  FormItemProps & {
    disabledFunc?: (record: DataType) => boolean;
    /** 表单项rules包含行数据 */
    rulesWithRecord?: (record: DataType) => FormItemProps['rules'];
    /** 当通过rulesWithRecord设置rules时，需要通过该属性来判断是否显示必填title */
    isRequired?: boolean;
  };

export type EditableTableColumnType<DataType extends CommonRecord> = Omit<
  TableColumnType<DataType>,
  'render'
> & {
  /** 当前列是否可编辑（默认为true） */
  editable?: boolean | ((record: DataType, index?: number) => boolean);
  /** 数据类型（默认为input） */
  valueType?: FormItemConfigType | string;
  /** 单元格组件的属性 */
  fieldProps?: {
    disabled?: boolean;
    [key: string]: any;
  };
  /** 单元格组件属性包含行数据和form */
  fieldPropsWithRecord?: (
    record: DataType,
    form: FormInstance<CommonRecord> | null,
  ) => CommonRecord;
  /** 表单组件的属性 */
  formItemProps?:
    | EditableTableFormItemProps<DataType>
    | ((record?: DataType) => EditableTableFormItemProps<DataType>);
  // children?: EditableTableProps<Record<string, DataType>>['columns'];
  children?: EditableTableProps<DataType>['columns'];
  /** 用于自定义 render 控制，如果使用 render，传入的参数顺序会混乱 */
  noFormItem?: boolean;
  /** 自定义渲染表单组件 */
  renderFormItem?: (
    record: DataType,
    index: number | undefined,
  ) => ReactElement;
  /** 自定义渲染单元格 */
  render?: (record: DataType, index: number | undefined) => ReactNode;
  /** 当前列是否支持批量修改 */
  batchModify?: boolean;
};

export type EditableTableCellProps<DataType extends CommonRecord> = {
  column: EditableTableColumnType<DataType> | undefined;
  record: DataType;
  index: number | undefined;
  onBlur?: (e: React.FocusEvent<HTMLElement>) => void;
  virtual?: boolean;
  getRowKey?: (record: DataType) => DataType[keyof DataType];
} & Pick<EditableTableProps<DataType>, 'showPopoverFormItem'> &
  Pick<EditableTableColumnType<DataType>, 'title'>;

export type EditableTableRowProps<DataType extends CommonRecord> =
  HTMLAttributes<HTMLTableRowElement> & {
    record: DataType;
    formRegister?: EditableTableRowFormRegister<DataType>;
    handleSave?: (
      record: DataType,
      changed: Partial<DataType> | undefined,
    ) => void;
    showFormItem?: boolean;
    onFieldChange?: (
      fieldName: string,
      value: any,
      record: CommonRecord,
    ) => void;
  };

export type EditableTableRef = {
  validateFields: () => Promise<boolean>;
  handleFormRow: (
    operationFunc: (allRowForm: (FormInstance | null)[]) => void,
  ) => void;
  /**从columns中提取rules做校验 */
  getColumns: () => EditableTableColumnType<CommonRecord>[];
  /**获取编辑表格校验错误信息 */
  getValidateErrors: () => Promise<(string[] | null)[]>;
};

export type EditableTableRowFormRegister<DataType extends CommonRecord> = {
  onRegister: (form: FormInstance<DataType>) => void;
  onUnregister: (form: FormInstance<DataType>) => void;
};
