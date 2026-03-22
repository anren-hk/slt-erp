import type { CommonRecord } from '@slt/base-utils';
import type { InputProps } from '@slt/base-ui';

export type OptionKey = number | string;

export type OptionGroupLayoutProps = {
  /** 勾选项类型 */
  type: 'checkbox' | 'radio';
  /** 选项数据 */
  list: CommonRecord[];
  /** 选项配置 */
  optionConfig?: {
    /** 一行展示tag数量 */
    colNumber?: number;
  };
  /** 已勾选的数据 */
  checkedKeys?: OptionKey[];
  /** 业务文案
   * @default '标签'
   */
  businessText?: string;
  /** 高亮的搜索内容 */
  highLightValue?: string;
  /** 自定义节点 label、value 的字段 */
  fieldNames?: {
    /** @default label */
    label?: string;
    /** @default value */
    value?: string;
    /** @default tip */
    tip?: string;
  };
  /** 添加标签配置 */
  addConfig?: {
    /** 展示添加输入框 */
    showAddInput: boolean;
    /** 输入框配置 */
    inputConfig?: InputProps;
    /** 添加标签 */
    onAdd: (value: string) => void;
    /** 取消添加 */
    onCancelAdd: () => void;
  };
  /** 操作配置 */
  operateConfig?: {
    /** 编辑选项 */
    onEdit?: (value: string, id: OptionKey) => void;
    /** 删除选项 */
    onDelete?: (item: CommonRecord) => void;
  };
};
