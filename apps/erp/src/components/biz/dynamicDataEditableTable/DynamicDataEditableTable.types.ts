import type { EditableTableProps, EditableTableRef } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

export type DynamicDataDTO = CommonRecord & {
  /** 数据唯一标识 */
  key: string;
};

export type DynamicDataEditableTableProps = {
  editableTableRef: React.RefObject<EditableTableRef>;
  /** 是否必填，为true且仅一条数据时不展示删除按钮
   * @default true
   */
  required?: boolean;
  /** 列表是否展示勾选项
   * @default true
   */
  showRowSelection?: boolean;
  /** 最大添加条数 */
  maxNum?: number;
  /** 可编辑表格props */
  tableProps: EditableTableProps<DynamicDataDTO>;
  /** 表格数据 */
  value?: DynamicDataDTO[];
  /** 是否展示添加&删除按钮
   * @default true
   */
  showAddDelBtn?: boolean;
  /** 修改数据 */
  onChange?: (value?: DynamicDataDTO[]) => void;
};
