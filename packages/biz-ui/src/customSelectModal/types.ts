import type { ReactNode } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { ModalProps } from '@slt/base-ui';

export type CustomSelectModalProps = Pick<ModalProps, 'title'> & {
  tabsOptions: {
    label: string;
    value: string;
    children: ReactNode;
  }[];
  /**当前tab */
  activeKey: string;
  /**自定义查询项FormItem */
  searchFormItemNode?: ReactNode;
  /**是否全选 */
  checkAll: boolean;
  indeterminate: boolean;
  /**当前选中的条数 */
  selectedLength?: number;
  onTabChange: (key: string) => void;
  /**全选 */
  onCheckAllChange: (checked: boolean) => void;
  /**反选 */
  onInvertSelect: () => void;
  /**搜索 */
  onSearch: (searchParams: CommonRecord) => void;
  onOk: () => void;
  onCancel?: () => void;
};

export type CustomSelectModalRef = {
  showModal: () => void;
  /**获取查询表单values */
  getSearchValues: () => CommonRecord;
};

export type GroupByLetterCheckboxListProps = {
  loading?: boolean;
  /**按首字母分组后的list */
  groupedOptions?: [string, CommonRecord[]][];
  /**勾选中的数据 */
  selectedKeys: CommonRecord[];
  fieldNames?: { label: string; value: string };
  onCheckboxChange: (checked: boolean, obj: CommonRecord) => void;
};
